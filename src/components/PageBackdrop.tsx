'use client';

import type { ReactNode } from 'react';

export type PageBackdropVariant =
  | 'gotham'
  | 'multiverse'
  | 'split-screen'
  | 'path'
  | 'cipher';

type TrackAccent = 'gotham' | 'solar' | 'flash' | 'lantern' | 'rift';

function getTrackAccent(trackSlug?: string): TrackAccent | null {
  const slug = trackSlug?.toLowerCase() ?? '';
  if (slug.includes('batman')) return 'gotham';
  if (
    slug.includes('superman') ||
    slug.includes('supergirl') ||
    slug.includes('new-dcu')
  ) {
    return 'solar';
  }
  if (slug.includes('flash')) return 'flash';
  if (slug.includes('green-lantern') || slug.includes('greenlantern')) {
    return 'lantern';
  }
  if (slug.includes('multiverse') || slug.includes('crisis')) return 'rift';
  return null;
}

function GothamScene() {
  return (
    <>
      <defs>
        <linearGradient id="pageGothamBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--world-secondary)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--world-secondary)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="pageGothamGlow">
          <stop offset="0" stopColor="var(--world-glow)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--world-glow)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="page-backdrop__motion page-backdrop__drift page-backdrop__drift--far">
        <ellipse
          cx="340"
          cy="410"
          rx="280"
          ry="155"
          fill="var(--world-glow)"
          opacity="0.16"
        />
        <path
          d="M660 805L632 292Q720 212 808 292L780 805Z"
          fill="url(#pageGothamBeam)"
        />
        <circle cx="720" cy="270" r="115" fill="url(#pageGothamGlow)" />
        <path
          d="M705 255A22 22 0 1 1 749 255A22 22 0 0 1 705 255ZM738 271L756 289"
          stroke="var(--world-secondary)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M0 704V636H75V590H112V671H156V565H202V664H247V620H298V704H351V600H401V672H445V554H492V670H540V616H588V704H0Z"
          fill="var(--world-primary)"
          opacity="0.76"
        />
        <path
          d="M0 784V710H104V663H149V735H216V675H265V755H326V690H375V766H442V659H496V739H566V689H619V784H0Z"
          fill="var(--world-primary)"
          opacity="0.9"
        />
        <path
          d="M0 843V784H160V750H211V823H285V756H330V843H0ZM414 843V777H487V747H532V818H602V760H640V843Z"
          fill="var(--world-art-ink)"
        />
        <g fill="var(--world-secondary)" opacity="0.82">
          <path d="M94 690h4v8h-4zM176 694h4v8h-4zM289 718h4v8h-4zM372 704h4v8h-4zM467 697h4v8h-4zM553 720h4v8h-4z" />
        </g>
        <g transform="translate(1440 0) scale(-1 1)" opacity="0.68">
          <path
            d="M0 704V636H75V590H112V671H156V565H202V664H247V620H298V704H351V600H401V672H445V554H492V670H540V616H588V704H0Z"
            fill="var(--world-primary)"
          />
          <path
            d="M0 784V710H104V663H149V735H216V675H265V755H326V690H375V766H442V659H496V739H566V689H619V784H0Z"
            fill="var(--world-primary)"
            opacity="0.82"
          />
        </g>
      </g>
    </>
  );
}

function MultiverseScene() {
  return (
    <>
      <g
        className="page-backdrop__motion page-backdrop__drift page-backdrop__drift--far"
        opacity="0.9"
      >
        <path
          d="M720 36L360 575M720 36L485 600M720 36L610 610M720 36L830 610M720 36L955 600M720 36L1080 575"
          fill="none"
          stroke="var(--world-glow)"
          strokeOpacity="0.62"
          strokeWidth="3"
        />
        <path
          d="M130 360C248 314 344 327 423 367C489 327 584 333 658 372M783 366C871 320 974 330 1047 370C1131 331 1221 339 1310 378"
          fill="none"
          stroke="var(--art-detail)"
          strokeOpacity="0.2"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M0 785V710H92V654H132V718H184V675H221V749H274V688H321V785H392V720H434V641H470V714H525V680H572V785H0ZM864 785V716H916V662H951V725H1002V680H1046V748H1098V694H1144V785H1204V729H1242V650H1280V714H1330V681H1374V785H1440Z"
          fill="var(--world-primary)"
          opacity="0.48"
        />
      </g>
      <g className="page-backdrop__motion page-backdrop__drift page-backdrop__drift--near">
        <g fill="none" strokeWidth="1.5">
          <path
            d="M210 216L436 330L614 191L805 330L1008 210L1226 352M272 612L436 330L647 584L805 330L1053 602L1226 352"
            stroke="var(--medium-comic)"
          />
          <path
            d="M210 216L272 612L647 584L1008 210L1053 602L1226 352"
            stroke="var(--medium-animation)"
            strokeDasharray="5 9"
          />
          <path
            d="M436 330L647 584L805 330L1053 602"
            stroke="var(--medium-film)"
          />
          <path d="M614 191L805 330L1008 210" stroke="var(--medium-tv)" />
        </g>
        <g fill="none" strokeWidth="1">
          <circle cx="146" cy="168" r="88" stroke="var(--medium-comic)" />
          <circle cx="146" cy="168" r="112" stroke="var(--medium-comic)" />
          <circle cx="1300" cy="686" r="94" stroke="var(--medium-tv)" />
          <circle cx="1300" cy="686" r="120" stroke="var(--medium-tv)" />
        </g>
        <g className="page-backdrop__detail">
          <circle cx="210" cy="216" r="15" fill="var(--medium-comic)" opacity="0.24" />
          <circle cx="436" cy="330" r="18" fill="var(--medium-animation)" opacity="0.23" />
          <circle cx="614" cy="191" r="13" fill="var(--medium-tv)" opacity="0.24" />
          <circle cx="805" cy="330" r="19" fill="var(--medium-film)" opacity="0.22" />
          <circle cx="1008" cy="210" r="15" fill="var(--medium-comic)" opacity="0.24" />
          <circle cx="1226" cy="352" r="18" fill="var(--medium-animation)" opacity="0.23" />
          <circle cx="272" cy="612" r="14" fill="var(--medium-tv)" opacity="0.2" />
          <circle cx="647" cy="584" r="17" fill="var(--medium-film)" opacity="0.22" />
          <circle cx="1053" cy="602" r="16" fill="var(--medium-comic)" opacity="0.22" />
          <g fill="none" strokeWidth="2">
            <circle cx="210" cy="216" r="7" stroke="var(--medium-comic)" />
            <circle cx="436" cy="330" r="8" stroke="var(--medium-animation)" />
            <circle cx="614" cy="191" r="6" stroke="var(--medium-tv)" />
            <circle cx="805" cy="330" r="8" stroke="var(--medium-film)" />
            <circle cx="1008" cy="210" r="7" stroke="var(--medium-comic)" />
            <circle cx="1226" cy="352" r="8" stroke="var(--medium-animation)" />
            <circle cx="272" cy="612" r="6" stroke="var(--medium-tv)" />
            <circle cx="647" cy="584" r="8" stroke="var(--medium-film)" />
            <circle cx="1053" cy="602" r="7" stroke="var(--medium-comic)" />
          </g>
        </g>
      </g>
    </>
  );
}

function SplitScreenScene() {
  return (
    <>
      <defs>
        <clipPath id="pageComicHalf">
          <path d="M0 0H820L672 900H0Z" />
        </clipPath>
        <linearGradient id="pageProjectorBeam" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--medium-film)" stopOpacity="0.19" />
          <stop offset="1" stopColor="var(--medium-film)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g
        className="page-backdrop__motion page-backdrop__drift page-backdrop__drift--near"
        fill="none"
        strokeLinecap="round"
      >
        <path
          d="M40 710L352 536L276 664L601 454M910 794L1167 600L1090 716L1418 478M176 242L426 120M1008 305L1310 174"
          stroke="var(--world-secondary)"
          strokeOpacity="0.45"
          strokeWidth="4"
        />
        <path
          d="M0 842L420 654M560 900L996 672M0 440L394 258M1058 0L1440 186"
          stroke="var(--world-primary)"
          strokeOpacity="0.48"
          strokeWidth="2"
        />
      </g>
      <g clipPath="url(#pageComicHalf)">
        <g
          className="page-backdrop__detail"
          fill="none"
          stroke="var(--medium-comic)"
        >
          <path d="M70 95H540V378H70Z M579 95H760V378H579Z M70 420H337V810H70Z M375 420H760V810H375Z" />
          <path
            d="M82 107H528V366H82ZM591 107H748V366H591ZM82 432H325V798H82ZM387 432H748V798H387Z"
            strokeOpacity="0.42"
          />
          <path d="M121 141L294 141M121 154L248 154M419 467L675 467" strokeOpacity="0.24" />
        </g>
      </g>
      <path d="M830 0L698 900H1440V0Z" fill="var(--world-art-ink)" opacity="0.12" />
      <path d="M1245 118L775 626L1052 900H1440V278Z" fill="url(#pageProjectorBeam)" />
      <g
        className="page-backdrop__detail"
        stroke="var(--medium-film)"
        fill="none"
      >
        <path d="M1354 0V900M1402 0V900" strokeOpacity="0.46" strokeWidth="2" />
        <path
          d="M1365 26h25v34h-25zM1365 89h25v34h-25zM1365 152h25v34h-25zM1365 215h25v34h-25zM1365 278h25v34h-25zM1365 341h25v34h-25zM1365 404h25v34h-25zM1365 467h25v34h-25zM1365 530h25v34h-25zM1365 593h25v34h-25zM1365 656h25v34h-25zM1365 719h25v34h-25zM1365 782h25v34h-25z"
          strokeOpacity="0.55"
        />
      </g>
      <g
        className="page-backdrop__detail"
        stroke="var(--medium-film)"
        strokeOpacity="0.12"
      >
        {Array.from({ length: 28 }, (_, index) => (
          <path key={index} d={`M700 ${index * 34}H1440`} />
        ))}
      </g>
      <path
        d="M830 0L698 900"
        stroke="var(--world-glow)"
        strokeOpacity="0.7"
        strokeWidth="3"
      />
      <path
        d="M840 0L708 900"
        stroke="var(--medium-comic)"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
    </>
  );
}

function TrackAccentScene({ accent }: { accent: TrackAccent | null }) {
  switch (accent) {
    case 'gotham':
      return (
        <g className="page-backdrop__detail">
          <ellipse
            cx="280"
            cy="650"
            rx="390"
            ry="185"
            fill="var(--medium-comic)"
            opacity="0.11"
          />
          <path
            d="M108 0L34 496M214 0L142 430M351 0L290 390M1167 0L1089 416M1314 0L1242 452M1412 0L1347 486"
            stroke="var(--art-sky)"
            strokeOpacity="0.32"
            strokeWidth="1.5"
          />
        </g>
      );
    case 'solar':
      return (
        <g className="page-backdrop__detail" strokeLinecap="round">
          <path
            d="M720 12L270 564M720 12L422 588M720 12L570 602M720 12L870 602M720 12L1018 588M720 12L1170 564"
            stroke="var(--art-gold)"
            strokeOpacity="0.25"
            strokeWidth="2"
          />
          <path
            d="M0 502C102 459 193 475 279 512C376 466 474 483 554 526M876 515C970 469 1084 471 1170 512C1262 472 1351 478 1440 520"
            stroke="var(--art-sky)"
            strokeOpacity="0.24"
            strokeWidth="3"
          />
        </g>
      );
    case 'flash':
      return (
        <g className="page-backdrop__detail">
          <path
            d="M0 0H1440V900H0Z"
            fill="var(--track-speed-tint)"
            opacity="0.12"
          />
          <path
            d="M64 580L322 438L251 585L535 352M920 658L1118 491L1038 628L1370 342M120 210L302 128M1050 238L1290 136"
            stroke="var(--art-gold)"
            strokeOpacity="0.36"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M0 698L238 636M820 822L1084 742M508 250L646 214M1202 526L1430 446"
            stroke="var(--art-detail)"
            strokeOpacity="0.25"
            strokeWidth="2"
          />
        </g>
      );
    case 'lantern':
      return (
        <g
          className="page-backdrop__motion page-backdrop__rotate"
          fill="none"
          stroke="var(--art-lantern)"
        >
          <circle cx="720" cy="450" r="134" strokeOpacity="0.28" strokeWidth="2" />
          <circle cx="720" cy="450" r="194" strokeOpacity="0.2" strokeWidth="1.5" />
          <circle cx="720" cy="450" r="254" strokeOpacity="0.12" strokeWidth="1" />
          <path
            d="M720 242L900 346V554L720 658L540 554V346Z M720 286L862 368V532L720 614L578 532V368Z"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
        </g>
      );
    case 'rift':
      return (
        <g className="page-backdrop__detail">
          <path d="M140 166H522V548H140Z" fill="var(--medium-comic)" opacity="0.08" />
          <path d="M415 260H814V659H415Z" fill="var(--medium-tv)" opacity="0.08" />
          <path d="M754 128H1160V534H754Z" fill="var(--medium-animation)" opacity="0.07" />
          <path d="M960 399H1306V745H960Z" fill="var(--medium-film)" opacity="0.08" />
          <path
            d="M720 105L690 260L742 319L671 403L741 466L682 584L735 647L704 809"
            fill="none"
            stroke="var(--art-detail)"
            strokeOpacity="0.34"
            strokeWidth="2"
          />
        </g>
      );
    default:
      return null;
  }
}

function PathScene({ trackSlug }: { trackSlug?: string }) {
  return (
    <>
      <defs>
        <linearGradient id="pageTrackPath" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--world-primary)" stopOpacity="0.56" />
          <stop offset="0.5" stopColor="var(--world-secondary)" stopOpacity="0.42" />
          <stop offset="1" stopColor="var(--world-glow)" stopOpacity="0.18" />
        </linearGradient>
        <radialGradient id="pageTrackHorizon">
          <stop offset="0" stopColor="var(--world-glow)" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--world-glow)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="720" cy="430" rx="480" ry="260" fill="url(#pageTrackHorizon)" />
      <g className="page-backdrop__detail" fill="var(--world-primary)" opacity="0.38">
        <path d="M430 399V340H472V302H492V360H526V316H551V380H589V348H624V399ZM804 399V344H841V300H862V357H889V320H914V385H956V335H981V399ZM1010 399V354H1042V329H1060V399Z" />
      </g>
      <g
        className="page-backdrop__motion page-backdrop__rotate page-backdrop__rotate--slow"
        fill="none"
        stroke="var(--world-primary)"
        strokeWidth="2"
      >
        <circle cx="720" cy="455" r="220" strokeOpacity="0.18" />
        <circle cx="720" cy="455" r="290" strokeOpacity="0.12" />
        <circle cx="720" cy="455" r="360" strokeOpacity="0.08" />
      </g>
      <g
        className="page-backdrop__detail"
        fill="none"
        stroke="var(--world-secondary)"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      >
        <path d="M230 492L273 467L316 492V542L273 567L230 542ZM356 492L399 467L442 492V542L399 567L356 542ZM998 492L1041 467L1084 492V542L1041 567L998 542ZM1124 492L1167 467L1210 492V542L1167 567L1124 542Z" />
        <path d="M296 607L339 582L382 607V657L339 682L296 657ZM1058 607L1101 582L1144 607V657L1101 682L1058 657Z" />
      </g>
      <path
        d="M720 900C672 810 794 739 720 660C636 570 514 535 640 454C737 392 814 383 720 300C683 266 702 230 720 206"
        stroke="url(#pageTrackPath)"
        strokeWidth="4"
        strokeLinecap="round"
        className="page-backdrop__motion page-backdrop__drift"
      />
      <g fill="var(--world-secondary)">
        <circle cx="720" cy="206" r="4" opacity="0.28" />
        <circle cx="720" cy="300" r="6" opacity="0.32" />
        <circle cx="814" cy="383" r="8" opacity="0.36" />
        <circle cx="640" cy="454" r="10" opacity="0.4" />
        <circle cx="514" cy="535" r="12" opacity="0.44" />
        <circle cx="720" cy="660" r="14" opacity="0.48" />
        <circle cx="794" cy="739" r="17" opacity="0.5" />
        <circle cx="672" cy="810" r="20" opacity="0.52" />
      </g>
      <g
        className="page-backdrop__detail"
        fill="none"
        stroke="var(--world-glow)"
        strokeLinecap="round"
        strokeWidth="2"
      >
        <path d="M680 474L669 458L680 442M842 401L857 388L843 375M530 548L516 535L531 521M770 674L784 661L770 646" />
      </g>
      <TrackAccentScene accent={getTrackAccent(trackSlug)} />
    </>
  );
}

function CipherScene() {
  return (
    <>
      <g
        className="page-backdrop__motion page-backdrop__rotate page-backdrop__rotate--slow"
        fill="none"
        stroke="var(--world-primary)"
        strokeWidth="1.5"
      >
        <circle cx="720" cy="440" r="260" strokeOpacity="0.17" />
        <circle cx="720" cy="440" r="292" strokeOpacity="0.1" strokeDasharray="2 12" />
        <g stroke="var(--world-secondary)" strokeOpacity="0.42">
          <path d="M720 150V184M720 150L732 165L720 180L708 165Z" />
          <path d="M923 224L899 248M923 224L927 245L906 249Z" />
          <path d="M1010 440H976M1010 440L995 452L980 440L995 428Z" />
          <path d="M923 656L899 632M923 656L902 660L898 639Z" />
          <path d="M720 730V696M720 730L708 715L720 700L732 715Z" />
          <path d="M517 656L541 632M517 656L538 660L542 639Z" />
          <path d="M430 440H464M430 440L445 428L460 440L445 452Z" />
          <path d="M517 224L541 248M517 224L538 220L542 241Z" />
        </g>
      </g>
      <path
        d="M542 535C587 504 626 482 720 512C814 482 853 504 898 535V631C831 590 789 585 720 622C651 585 609 590 542 631V535Z"
        stroke="var(--art-detail)"
        strokeOpacity="0.28"
        strokeWidth="2"
        fill="var(--world-art-ink)"
        fillOpacity="0.08"
      />
      <path
        d="M720 512V622M542 535C602 554 660 584 720 622M898 535C838 554 780 584 720 622"
        stroke="var(--art-detail)"
        strokeOpacity="0.23"
        strokeWidth="1.5"
      />
      <g className="page-backdrop__motion page-backdrop__dust" fill="var(--art-detail)">
        <circle cx="342" cy="314" r="2" opacity="0.45" />
        <circle cx="1080" cy="287" r="2.5" opacity="0.36" />
        <circle cx="360" cy="616" r="1.5" opacity="0.4" />
        <circle cx="1061" cy="601" r="2" opacity="0.42" />
        <circle cx="790" cy="142" r="1.5" opacity="0.35" />
        <circle cx="664" cy="745" r="2" opacity="0.38" />
      </g>
      <g className="page-backdrop__motion page-backdrop__dust" fill="var(--world-glow)">
        <circle cx="458" cy="384" r="3" opacity="0.5" />
        <circle cx="980" cy="483" r="2.5" opacity="0.48" />
        <circle cx="842" cy="692" r="2" opacity="0.42" />
      </g>
    </>
  );
}

function getScene(
  variant: PageBackdropVariant,
  trackSlug?: string
): ReactNode {
  switch (variant) {
    case 'gotham':
      return <GothamScene />;
    case 'multiverse':
      return <MultiverseScene />;
    case 'split-screen':
      return <SplitScreenScene />;
    case 'path':
      return <PathScene trackSlug={trackSlug} />;
    case 'cipher':
      return <CipherScene />;
  }
}

export default function PageBackdrop({
  variant,
  trackSlug,
  active = true,
}: {
  variant: PageBackdropVariant;
  trackSlug?: string;
  active?: boolean;
}) {
  const scene = getScene(variant, trackSlug);

  return (
    <div
      aria-hidden="true"
      role="presentation"
      data-world-art={active ? variant : 'inactive'}
      className="page-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-screen overflow-hidden"
    >
      {active && (
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          style={{
            maskImage:
              'radial-gradient(ellipse 42% 46% at 50% 40%, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.42) 58%, #000 100%), linear-gradient(to bottom, #000 0%, #000 76%, transparent 100%)',
            maskComposite: 'intersect',
            WebkitMaskImage:
              'radial-gradient(ellipse 42% 46% at 50% 40%, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.42) 58%, #000 100%), linear-gradient(to bottom, #000 0%, #000 76%, transparent 100%)',
            WebkitMaskComposite: 'source-in',
          }}
        >
          <defs>
            <pattern
              id="pageBackdropHalftone"
              width="9"
              height="9"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="1.5"
                cy="1.5"
                r="1"
                fill="var(--halftone-dot)"
              />
            </pattern>
            <style>{`
            .page-backdrop__art {
              opacity: 0.68;
            }
            .page-backdrop__motion {
              transform-box: fill-box;
              transform-origin: center;
              will-change: transform;
            }
            .page-backdrop__drift {
              animation: page-backdrop-drift 72s ease-in-out infinite;
            }
            .page-backdrop__rotate {
              animation: page-backdrop-rotate 110s linear infinite;
            }
            .page-backdrop__rotate--slow {
              animation-duration: 150s;
            }
            .page-backdrop__dust {
              animation: page-backdrop-float 36s ease-in-out infinite;
            }
            .page-backdrop__drift--far {
              animation-duration: 110s;
            }
            .page-backdrop__drift--near {
              animation-duration: 58s;
            }
            @keyframes page-backdrop-drift {
              0%, 100% { transform: translateX(-6px); }
              50% { transform: translateX(6px); }
            }
            @keyframes page-backdrop-rotate {
              to { transform: rotate(360deg); }
            }
            @keyframes page-backdrop-float {
              0%, 100% { opacity: 0.65; transform: translateY(0); }
              50% { opacity: 1; transform: translateY(-4px); }
            }
            @media (max-width: 767px) {
              .page-backdrop__art { opacity: 0.4; }
              .page-backdrop__detail { display: none; }
              .page-backdrop__motion { animation-duration: 140s; }
            }
            @media (prefers-reduced-motion: reduce) {
              .page-backdrop__motion {
                animation: none !important;
                will-change: auto;
              }
            }
          `}</style>
          </defs>
          <rect width="1440" height="900" fill="url(#pageBackdropHalftone)" />
          <g className="page-backdrop__art">{scene}</g>
        </svg>
      )}
    </div>
  );
}
