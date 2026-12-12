#!/usr/bin/env python3
"""Fetch draft DC Comics and screen metadata from TMDB and Metron APIs.

Reads optional credentials from `.env.local` (or existing environment variables):
  - TMDB_BEARER_TOKEN or TMDB_API_KEY
  - METRON_USER and METRON_PASS

Writes normalized draft records to `scripts/draft_lore_nodes.json` for manual
review before curating into `src/data/dcLoreGraph.ts`.
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import sys
import time
from pathlib import Path
from typing import Any

import requests

TMDB_BASE_URL = "https://api.themoviedb.org/3"
METRON_BASE_URL = "https://metron.cloud/api"
USER_AGENT = "DC-Decoded-Metadata-Helper/1.0"
DEFAULT_MAX_RETRIES = 3


def load_env_file(env_path: Path) -> None:
    """Load key=value pairs from `.env.local` into os.environ if not already set."""
    if not env_path.is_file():
        return

    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[len("export ") :].strip()
        if "=" not in line:
            continue

        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip()

        if (
            len(value) >= 2
            and ((value[0] == '"' and value[-1] == '"') or (value[0] == "'" and value[-1] == "'"))
        ):
            value = value[1:-1]

        if key and key not in os.environ:
            os.environ[key] = value


def slugify_id(title: str, year: int | None, kind: str) -> str:
    """Create a kebab-case LoreNode-style draft ID."""
    base = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    if year:
        return f"{base}-{year}"
    if kind == "comic":
        return f"{base}-comic"
    return base


def map_medium(kind: str, is_animated: bool = False) -> str:
    """Map candidate kind to DC Decoded MediumType values."""
    normalized = kind.strip().lower()
    if normalized == "comic":
        return "Comic Arc"
    if normalized == "movie":
        return "Animated Film" if is_animated else "Live-Action Film"
    if normalized == "tv":
        return "Animated Series" if is_animated else "Live-Action Series"
    return "Comic Arc"


def request_with_retry(
    session: requests.Session,
    url: str,
    *,
    headers: dict[str, str] | None = None,
    params: dict[str, Any] | None = None,
    timeout: float = 15.0,
    max_retries: int = DEFAULT_MAX_RETRIES,
) -> requests.Response:
    """Perform a GET request with Retry-After support for 429/503 responses."""
    attempt = 0
    while True:
        response = session.get(
            url,
            headers=headers,
            params=params,
            timeout=timeout,
        )
        if response.status_code not in (429, 503) or attempt >= max_retries:
            response.raise_for_status()
            return response

        retry_after_raw = response.headers.get("Retry-After", "").strip()
        wait_seconds = 2.0 * (attempt + 1)
        if retry_after_raw.isdigit():
            wait_seconds = min(float(retry_after_raw), 60.0)

        attempt += 1
        print(
            f"[rate-limit] {response.status_code} on {url}; sleeping {wait_seconds:.1f}s (retry {attempt}/{max_retries})",
            file=sys.stderr,
        )
        time.sleep(wait_seconds)


def build_tmdb_auth(
    api_key: str | None,
    bearer_token: str | None,
) -> tuple[dict[str, str], dict[str, Any]]:
    """Return TMDB request headers and base query parameters."""
    headers = {"Accept": "application/json", "User-Agent": USER_AGENT}
    params: dict[str, Any] = {}
    if bearer_token:
        headers["Authorization"] = f"Bearer {bearer_token}"
    elif api_key:
        params["api_key"] = api_key
    return headers, params


def fetch_tmdb_candidate(
    session: requests.Session,
    candidate: dict[str, Any],
    api_key: str | None,
    bearer_token: str | None,
) -> dict[str, Any]:
    """Query TMDB `/3/search/movie` or `/3/search/tv` and normalize draft fields."""
    title = str(candidate.get("title", "")).strip()
    year = candidate.get("year")
    kind = str(candidate.get("kind", "movie")).strip().lower()
    draft_id = slugify_id(title, year if isinstance(year, int) else None, kind)

    if not api_key and not bearer_token:
        return {
            "id": draft_id,
            "title": title,
            "year": year,
            "medium": map_medium(kind),
            "creators": [],
            "rawSynopsis": "",
            "notes": "Skipped TMDB lookup: set TMDB_API_KEY or TMDB_BEARER_TOKEN in .env.local.",
            "source": "tmdb",
        }

    headers, base_params = build_tmdb_auth(api_key, bearer_token)
    endpoint = "movie" if kind == "movie" else "tv"
    search_params: dict[str, Any] = {
        **base_params,
        "query": title,
        "include_adult": "false",
    }
    if isinstance(year, int):
        search_params["year" if endpoint == "movie" else "first_air_date_year"] = year

    search_resp = request_with_retry(
        session,
        f"{TMDB_BASE_URL}/search/{endpoint}",
        headers=headers,
        params=search_params,
    )
    results = search_resp.json().get("results") or []
    if not results:
        return {
            "id": draft_id,
            "title": title,
            "year": year,
            "medium": map_medium(kind),
            "creators": [],
            "rawSynopsis": "",
            "notes": f"No TMDB {endpoint} match found for '{title}'.",
            "source": "tmdb",
        }

    match = results[0]
    tmdb_id = match.get("id")
    matched_title = match.get("title") or match.get("name") or title
    release_date = match.get("release_date") or match.get("first_air_date") or ""
    matched_year = (
        int(release_date[:4])
        if len(release_date) >= 4 and release_date[:4].isdigit()
        else year
    )
    genre_ids = set(match.get("genre_ids") or [])
    is_animated = 16 in genre_ids  # TMDB Animation genre ID is 16

    creators: list[str] = []
    notes_parts = [f"TMDB {endpoint} ID: {tmdb_id}"]

    if tmdb_id:
        if endpoint == "movie":
            credits_resp = request_with_retry(
                session,
                f"{TMDB_BASE_URL}/movie/{tmdb_id}/credits",
                headers=headers,
                params=base_params,
            )
            crew = credits_resp.json().get("crew") or []
            seen: set[str] = set()
            for member in crew:
                job = str(member.get("job", ""))
                name = str(member.get("name", "")).strip()
                if name and job in {"Director", "Writer", "Screenplay"} and name not in seen:
                    seen.add(name)
                    creators.append(name)
                if len(creators) >= 4:
                    break
        else:
            details_resp = request_with_retry(
                session,
                f"{TMDB_BASE_URL}/tv/{tmdb_id}",
                headers=headers,
                params=base_params,
            )
            details = details_resp.json()
            for creator in details.get("created_by") or []:
                name = str(creator.get("name", "")).strip()
                if name and name not in creators:
                    creators.append(name)
            for genre in details.get("genres") or []:
                if genre.get("id") == 16:
                    is_animated = True

    if match.get("vote_average") is not None:
        notes_parts.append(f"TMDB rating: {match['vote_average']}")

    return {
        "id": slugify_id(matched_title, matched_year if isinstance(matched_year, int) else None, kind),
        "title": matched_title,
        "year": matched_year,
        "medium": map_medium(kind, is_animated=is_animated),
        "creators": creators,
        "rawSynopsis": str(match.get("overview") or "").strip(),
        "notes": " | ".join(notes_parts),
        "source": "tmdb",
    }


def build_metron_headers(metron_user: str, metron_pass: str) -> dict[str, str]:
    """Build Authorization: Basic headers for Metron API."""
    token = base64.b64encode(f"{metron_user}:{metron_pass}".encode("utf-8")).decode("ascii")
    return {
        "Accept": "application/json",
        "Authorization": f"Basic {token}",
        "User-Agent": USER_AGENT,
    }


def fetch_metron_candidate(
    session: requests.Session,
    candidate: dict[str, Any],
    metron_user: str | None,
    metron_pass: str | None,
) -> dict[str, Any]:
    """Query Metron `/api/series/` (and `/api/issue/`) with Basic auth and Retry-After handling."""
    title = str(candidate.get("title", "")).strip()
    year = candidate.get("year")
    draft_id = slugify_id(title, year if isinstance(year, int) else None, "comic")

    if not metron_user or not metron_pass:
        return {
            "id": draft_id,
            "title": title,
            "year": year,
            "medium": "Comic Arc",
            "creators": [],
            "rawSynopsis": "",
            "notes": "Skipped Metron lookup: set METRON_USER and METRON_PASS in .env.local.",
            "source": "metron",
        }

    headers = build_metron_headers(metron_user, metron_pass)
    series_params: dict[str, Any] = {"name": title}
    if isinstance(year, int):
        series_params["year_began"] = year

    series_resp = request_with_retry(
        session,
        f"{METRON_BASE_URL}/series/",
        headers=headers,
        params=series_params,
    )
    series_results = series_resp.json().get("results") or []

    # Fallback to issue search if series query returns no hits
    if not series_results:
        issue_resp = request_with_retry(
            session,
            f"{METRON_BASE_URL}/issue/",
            headers=headers,
            params={"series_name": title},
        )
        issue_results = issue_resp.json().get("results") or []
        if not issue_results:
            return {
                "id": draft_id,
                "title": title,
                "year": year,
                "medium": "Comic Arc",
                "creators": [],
                "rawSynopsis": "",
                "notes": f"No Metron series or issue match found for '{title}'.",
                "source": "metron",
            }

        first_issue = issue_results[0]
        issue_id = first_issue.get("id")
        issue_detail = request_with_retry(
            session,
            f"{METRON_BASE_URL}/issue/{issue_id}/",
            headers=headers,
        ).json()
        creators = [
            str(credit.get("creator", "")).strip()
            for credit in (issue_detail.get("credits") or [])
            if str(credit.get("creator", "")).strip()
        ]
        cover_date = str(issue_detail.get("cover_date") or "")
        matched_year = (
            int(cover_date[:4])
            if len(cover_date) >= 4 and cover_date[:4].isdigit()
            else year
        )
        return {
            "id": slugify_id(title, matched_year if isinstance(matched_year, int) else None, "comic"),
            "title": str(issue_detail.get("series", {}).get("name") or title),
            "year": matched_year,
            "medium": "Comic Arc",
            "creators": list(dict.fromkeys(creators))[:6],
            "rawSynopsis": str(issue_detail.get("desc") or "").strip(),
            "notes": f"Metron issue ID: {issue_id}",
            "source": "metron",
        }

    series_hit = series_results[0]
    series_id = series_hit.get("id")
    matched_title = str(series_hit.get("name") or title).strip()
    matched_year = series_hit.get("year_began") or year

    series_detail = request_with_retry(
        session,
        f"{METRON_BASE_URL}/series/{series_id}/",
        headers=headers,
    ).json()

    creators: list[str] = []
    raw_synopsis = str(series_detail.get("desc") or "").strip()

    # Fetch first issue of the series to gather key credits and fallback synopsis
    issues_resp = request_with_retry(
        session,
        f"{METRON_BASE_URL}/issue/",
        headers=headers,
        params={"series_id": series_id},
    )
    issues = issues_resp.json().get("results") or []
    if issues:
        first_issue_id = issues[0].get("id")
        if first_issue_id:
            issue_detail = request_with_retry(
                session,
                f"{METRON_BASE_URL}/issue/{first_issue_id}/",
                headers=headers,
            ).json()
            for credit in issue_detail.get("credits") or []:
                name = str(credit.get("creator", "")).strip()
                if name and name not in creators:
                    creators.append(name)
            if not raw_synopsis:
                raw_synopsis = str(issue_detail.get("desc") or "").strip()

    issue_count = series_detail.get("issue_count")
    notes_parts = [f"Metron series ID: {series_id}"]
    if issue_count is not None:
        notes_parts.append(f"Issues: {issue_count}")

    return {
        "id": slugify_id(matched_title, matched_year if isinstance(matched_year, int) else None, "comic"),
        "title": matched_title,
        "year": matched_year,
        "medium": "Comic Arc",
        "creators": creators[:6],
        "rawSynopsis": raw_synopsis,
        "notes": " | ".join(notes_parts),
        "source": "metron",
    }


def parse_args() -> argparse.Namespace:
    repo_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(
        description="Fetch draft DC metadata from TMDB and Metron into JSON."
    )
    parser.add_argument(
        "--input",
        type=Path,
        default=repo_root / "scripts" / "sample_candidates.json",
        help="Path to candidate JSON file.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=repo_root / "scripts" / "draft_lore_nodes.json",
        help="Path to output draft JSON file.",
    )
    parser.add_argument(
        "--env",
        type=Path,
        default=repo_root / ".env.local",
        help="Path to .env.local file.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    load_env_file(args.env)

    if not args.input.is_file():
        print(f"Input file not found: {args.input}", file=sys.stderr)
        return 1

    candidates_raw: Any = json.loads(args.input.read_text(encoding="utf-8"))
    if not isinstance(candidates_raw, list):
        print("Input JSON must be a list of candidate objects.", file=sys.stderr)
        return 1

    tmdb_api_key = os.environ.get("TMDB_API_KEY")
    tmdb_bearer_token = os.environ.get("TMDB_BEARER_TOKEN")
    metron_user = os.environ.get("METRON_USER")
    metron_pass = os.environ.get("METRON_PASS")

    draft_records: list[dict[str, Any]] = []
    with requests.Session() as session:
        for candidate in candidates_raw:
            if not isinstance(candidate, dict):
                continue
            kind = str(candidate.get("kind", "")).strip().lower()
            try:
                if kind in {"movie", "tv"}:
                    record = fetch_tmdb_candidate(
                        session,
                        candidate,
                        tmdb_api_key,
                        tmdb_bearer_token,
                    )
                elif kind == "comic":
                    record = fetch_metron_candidate(
                        session,
                        candidate,
                        metron_user,
                        metron_pass,
                    )
                else:
                    record = {
                        "id": slugify_id(str(candidate.get("title", "unknown")), None, kind),
                        "title": candidate.get("title", ""),
                        "year": candidate.get("year"),
                        "medium": "Unknown",
                        "creators": [],
                        "rawSynopsis": "",
                        "notes": f"Unsupported candidate kind: {kind!r}. Expected 'movie', 'tv', or 'comic'.",
                        "source": "none",
                    }
            except requests.RequestException as exc:
                title = str(candidate.get("title", ""))
                year = candidate.get("year")
                record = {
                    "id": slugify_id(title, year if isinstance(year, int) else None, kind),
                    "title": title,
                    "year": year,
                    "medium": map_medium(kind),
                    "creators": [],
                    "rawSynopsis": "",
                    "notes": f"Request error: {exc}",
                    "source": "error",
                }
            draft_records.append(record)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(draft_records, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(draft_records)} draft records to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
