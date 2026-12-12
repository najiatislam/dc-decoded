export default function HeroArt() {
  return (
    <div
      className="relative aspect-[16/9] w-full overflow-hidden lg:aspect-[4/5]"
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 12%, #000 100%)',
        maskComposite: 'intersect',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 12%, #000 100%)',
        WebkitMaskComposite: 'source-in',
      }}
    >
      <svg
        viewBox="0 0 640 500"
        fill="none"
        role="presentation"
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full select-none"
      >
        <defs>
          <linearGradient id="heroArtSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--hero-sky-start)" />
            <stop offset="0.62" stopColor="var(--hero-sky-mid)" />
            <stop offset="1" stopColor="var(--hero-sky-end)" />
          </linearGradient>
          <linearGradient id="heroArtBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--hero-gold)" stopOpacity="0.35" />
            <stop offset="0.38" stopColor="var(--hero-gold)" stopOpacity="0.16" />
            <stop offset="1" stopColor="var(--hero-gold)" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="heroArtSpotlight">
            <stop offset="0" stopColor="var(--hero-spotlight-core)" stopOpacity="0.94" />
            <stop offset="0.24" stopColor="var(--hero-gold)" stopOpacity="0.58" />
            <stop offset="0.64" stopColor="var(--hero-gold)" stopOpacity="0.18" />
            <stop offset="1" stopColor="var(--hero-gold)" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id="heroArtGroundFog"
            x1="0"
            y1="1"
            x2="0"
            y2="0"
          >
            <stop offset="0" stopColor="var(--hero-ground-fog-a)" stopOpacity="0.24" />
            <stop offset="0.38" stopColor="var(--hero-ground-fog-b)" stopOpacity="0.12" />
            <stop offset="1" stopColor="var(--hero-ground-fog-b)" stopOpacity="0" />
          </linearGradient>
          <pattern
            id="heroArtHalftone"
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1.5" cy="1.5" r="1" fill="var(--art-detail)" />
          </pattern>
          <filter
            id="heroArtCloudBlur"
            x="-20%"
            y="-40%"
            width="140%"
            height="180%"
          >
            <feGaussianBlur stdDeviation="13" />
          </filter>
          <filter
            id="heroArtGlowBlur"
            x="-100%"
            y="-100%"
            width="300%"
            height="300%"
          >
            <feGaussianBlur stdDeviation="15" />
          </filter>
          <filter
            id="heroArtSpotlightBlur"
            x="-100%"
            y="-100%"
            width="300%"
            height="300%"
          >
            <feGaussianBlur stdDeviation="24" />
          </filter>
          <filter
            id="heroArtAccentGlow"
            x="-100%"
            y="-100%"
            width="300%"
            height="300%"
          >
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <filter
            id="heroArtWindowGlow"
            x="-100%"
            y="-100%"
            width="300%"
            height="300%"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="1.4"
              result="windowBlur"
            />
            <feMerge>
              <feMergeNode in="windowBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <style>{`
            .hero-art__clouds {
              transform-box: fill-box;
              transform-origin: center;
            }
            .hero-art__clouds--slow {
              animation: hero-art-cloud-drift 42s ease-in-out infinite;
            }
            .hero-art__clouds--slower {
              animation: hero-art-cloud-drift 58s ease-in-out infinite reverse;
            }
            .hero-art__beam-glow,
            .hero-art__spotlight {
              animation: hero-art-pulse 7s ease-in-out infinite;
            }
            .hero-art__float {
              transform-box: fill-box;
              transform-origin: center;
              animation: hero-art-float 6.2s ease-in-out infinite;
            }
            .hero-art__float--film {
              animation-duration: 7.1s;
              animation-delay: -1.2s;
            }
            .hero-art__float--speech {
              animation-duration: 5.8s;
              animation-delay: -2.1s;
            }
            .hero-art__float--screen {
              animation-duration: 6.7s;
              animation-delay: -0.8s;
            }
            @keyframes hero-art-cloud-drift {
              0%, 100% { transform: translateX(-5px); }
              50% { transform: translateX(7px); }
            }
            @keyframes hero-art-pulse {
              0%, 100% { opacity: 0.72; }
              50% { opacity: 1; }
            }
            @keyframes hero-art-float {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-5px); }
            }
            @media (prefers-reduced-motion: reduce) {
              .hero-art__clouds,
              .hero-art__beam-glow,
              .hero-art__spotlight,
              .hero-art__float {
                animation: none !important;
              }
            }
          `}</style>
        </defs>

        <rect width="640" height="500" fill="url(#heroArtSky)" />

        <g
          className="hero-art__clouds hero-art__clouds--slow"
          fill="var(--hero-cloud-a)"
          opacity="0.34"
          filter="url(#heroArtCloudBlur)"
        >
          <path d="M-25 104C18 62 68 89 92 70C121 49 164 62 174 95C214 70 263 92 268 123C234 144 205 136 174 145C128 158 85 134 50 150C19 162-7 143-25 104Z" />
          <path d="M404 91C441 54 478 76 501 61C533 42 580 58 588 91C626 71 664 96 673 122C635 146 604 134 571 150C521 169 477 137 443 148C417 156 392 128 404 91Z" />
        </g>
        <g
          className="hero-art__clouds hero-art__clouds--slower"
          fill="var(--hero-cloud-b)"
          opacity="0.22"
          filter="url(#heroArtCloudBlur)"
        >
          <path d="M56 207C87 175 119 188 146 176C181 161 213 180 220 204C254 190 288 209 295 231C263 252 239 241 212 251C173 265 139 241 111 253C81 265 54 239 56 207Z" />
          <path d="M373 205C411 172 446 189 470 173C506 151 542 172 548 198C584 183 622 204 628 231C595 252 569 241 540 254C498 271 464 244 433 256C402 267 372 239 373 205Z" />
        </g>
        <rect
          width="640"
          height="500"
          fill="url(#heroArtHalftone)"
          opacity="0.035"
        />

        <g stroke="var(--hero-lightning)" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M48 154L63 167L56 181L73 194"
            strokeOpacity="0.34"
            strokeWidth="1.5"
          />
          <path
            d="M590 170L574 184L582 199L566 213"
            strokeOpacity="0.3"
            strokeWidth="1.5"
          />
          <path
            d="M105 257L116 268L109 279"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
          <path
            d="M536 260L524 272L531 284"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
        </g>

        <g fill="var(--hero-star)">
          <circle cx="110" cy="92" r="1.3" opacity="0.52" />
          <circle cx="528" cy="112" r="1.4" opacity="0.44" />
          <circle cx="472" cy="178" r="1" opacity="0.42" />
          <circle cx="151" cy="180" r="1" opacity="0.4" />
          <circle cx="389" cy="74" r="1.2" opacity="0.38" />
        </g>

        <g className="hero-art__beam-glow">
          <path
            d="M286 184C296 157 344 157 354 184L412 408H228L286 184Z"
            fill="url(#heroArtBeam)"
          />
          <path
            d="M286 184L228 408M354 184L412 408"
            stroke="var(--hero-gold)"
            strokeOpacity="0.34"
            strokeWidth="1.5"
          />
          <ellipse
            cx="320"
            cy="253"
            rx="74"
            ry="153"
            fill="var(--hero-gold)"
            opacity="0.075"
            filter="url(#heroArtGlowBlur)"
          />
        </g>

        <g className="hero-art__spotlight">
          <circle cx="320" cy="151" r="82" fill="url(#heroArtSpotlight)" />
          <circle
            cx="320"
            cy="151"
            r="58"
            fill="var(--hero-gold)"
            opacity="0.34"
            filter="url(#heroArtSpotlightBlur)"
          />
          <circle
            cx="320"
            cy="151"
            r="40"
            fill="url(#heroArtSpotlight)"
            stroke="var(--hero-gold)"
            strokeOpacity="0.64"
            strokeWidth="1"
          />
        </g>
        <g>
          <circle
            cx="320"
            cy="146"
            r="19"
            stroke="var(--hero-gold)"
            strokeWidth="3"
          />
          <circle
            cx="320"
            cy="146"
            r="7"
            stroke="var(--hero-gold)"
            strokeOpacity="0.72"
            strokeWidth="1.5"
          />
          <path
            d="M334 160L351 177"
            stroke="var(--hero-gold)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="320" cy="146" r="2" fill="var(--hero-gold)" />
        </g>

        <g className="hero-art__float">
          <rect
            x="153"
            y="211"
            width="46"
            height="58"
            rx="8"
            fill="var(--hero-lightning)"
            opacity="0.3"
            filter="url(#heroArtAccentGlow)"
          />
          <rect
            x="160"
            y="218"
            width="32"
            height="44"
            rx="2"
            stroke="var(--hero-lightning)"
            strokeOpacity="0.85"
            strokeWidth="2"
          />
          <path
            d="M160 234H192M170 219V234M181 234V261"
            stroke="var(--hero-lightning)"
            strokeOpacity="0.75"
            strokeWidth="1.2"
          />
        </g>
        <g className="hero-art__float hero-art__float--film">
          <rect
            x="440"
            y="218"
            width="62"
            height="46"
            rx="8"
            fill="var(--hero-film)"
            opacity="0.3"
            filter="url(#heroArtAccentGlow)"
          />
          <rect
            x="448"
            y="224"
            width="46"
            height="34"
            rx="3"
            stroke="var(--hero-film)"
            strokeWidth="2"
          />
          <path
            d="M457 225V232M468 225V232M479 225V232M490 225V232M457 250V257M468 250V257M479 250V257M490 250V257"
            stroke="var(--hero-film)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M466 234L480 241L466 248V234Z" fill="var(--hero-film)" />
        </g>
        <g className="hero-art__float hero-art__float--speech">
          <ellipse
            cx="193"
            cy="315"
            rx="35"
            ry="29"
            fill="var(--hero-animation)"
            opacity="0.3"
            filter="url(#heroArtAccentGlow)"
          />
          <path
            d="M174 295H212A7 7 0 0 1 219 302V320A7 7 0 0 1 212 327H193L183 336V327H174A7 7 0 0 1 167 320V302A7 7 0 0 1 174 295Z"
            stroke="var(--hero-animation)"
            strokeWidth="2"
          />
          <path
            d="M179 307H207M179 315H200"
            stroke="var(--hero-animation)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
        <g className="hero-art__float hero-art__float--screen">
          <rect
            x="423"
            y="285"
            width="62"
            height="48"
            rx="9"
            fill="var(--hero-tv)"
            opacity="0.3"
            filter="url(#heroArtAccentGlow)"
          />
          <rect
            x="430"
            y="292"
            width="48"
            height="34"
            rx="4"
            stroke="var(--hero-tv)"
            strokeWidth="2"
          />
          <path
            d="M447 327V334M461 327V334M442 335H466"
            stroke="var(--hero-tv)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="454" cy="309" r="2" fill="var(--hero-tv)" />
        </g>

        <path
          d="M0 400V367H28V350H43V378H65V332H84V365H105V346H126V378H144V359H165V388H184V341H206V370H226V327H247V365H268V350H287V381H306V338H328V374H348V353H371V386H392V346H414V367H437V329H458V372H481V350H501V383H523V342H546V371H569V351H591V381H614V360H640V500H0V400Z"
          fill="var(--hero-city-far)"
        />
        <path
          d="M0 429V397H44V380H63V414H88V389H111V424H135V402H159V431H180V389L194 362L208 389V422H228V382H250V415H274V397H296V429H319V391H343V420H365V400H388V431H410V384L425 352L440 384V417H464V395H486V429H509V388H534V420H558V400H581V430H606V393H640V500H0V429Z"
          fill="var(--hero-city-mid)"
        />
        <g fill="var(--hero-city-mid)">
          <path d="M145 430V365H157V341L168 310L179 341V365H191V430Z" />
          <path d="M242 430V350H253V331H260L270 310L280 331H289V350H300V430Z" />
          <rect x="454" y="350" width="30" height="22" rx="3" />
        </g>
        <g
          stroke="var(--art-detail)"
          strokeOpacity="0.48"
          strokeWidth="1.2"
          strokeLinecap="round"
        >
          <path d="M157 365H179M168 341V332M260 331H280" />
          <circle cx="270" cy="346" r="7" />
          <path d="M270 346V341M270 346L274 348" />
          <ellipse cx="469" cy="350" rx="15" ry="5" />
          <path d="M457 354V372M481 354V372" />
        </g>
        <path
          d="M184 389L194 362L208 389H228V382H242V350H253V331H260L270 310L280 331H289V350H300V429H319V391H343V420H365V400H388V431H410L425 352L440 384V417H454V350H484V372H501V383"
          stroke="var(--hero-gold)"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M0 454V430H48V414H72V446H95V426H118V455H140V438H163V462H186V425H207V450H230V418H249V451H273V433H294V452H315V410L328 390L341 410V448H362V425H385V457H409V435H432V454H454V414H473V446H497V429H520V455H544V420H565V449H588V433H611V455H640V500H0V454Z"
          fill="var(--hero-city-front)"
        />
        <path
          d="M315 410L328 390L341 410"
          stroke="var(--hero-gold)"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <rect
          x="0"
          y="405"
          width="640"
          height="95"
          fill="url(#heroArtGroundFog)"
        />
        <g fill="var(--hero-gold)" filter="url(#heroArtWindowGlow)">
          <rect x="34" y="433" width="3" height="5" opacity="0.7" />
          <rect x="55" y="423" width="3" height="5" opacity="0.7" />
          <rect x="101" y="435" width="3" height="5" opacity="0.7" />
          <rect x="151" y="444" width="3" height="5" opacity="0.7" />
          <rect x="191" y="434" width="3" height="5" opacity="0.7" />
          <rect x="216" y="439" width="3" height="5" opacity="0.7" />
          <rect x="270" y="436" width="3" height="5" opacity="0.7" />
          <rect x="373" y="437" width="3" height="5" opacity="0.7" />
          <rect x="402" y="444" width="3" height="5" opacity="0.7" />
          <rect x="461" y="429" width="3" height="5" opacity="0.7" />
          <rect x="511" y="438" width="3" height="5" opacity="0.7" />
          <rect x="578" y="437" width="3" height="5" opacity="0.7" />
          <rect x="600" y="441" width="3" height="5" opacity="0.7" />
        </g>
        <path
          d="M312 410H328V402H334V410H340"
          stroke="var(--hero-gold)"
          strokeOpacity="0.68"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="326" cy="401" r="3" fill="var(--hero-gold)" opacity="0.78" />

      </svg>
    </div>
  );
}
