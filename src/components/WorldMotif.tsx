import type { WorldDefinition } from '@/lib/worlds';

function SunlitMotif() {
  const rays = Array.from({ length: 12 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 12;
    const innerX = 860 + Math.cos(angle) * 56;
    const innerY = 142 + Math.sin(angle) * 56;
    const outerX = 860 + Math.cos(angle) * 98;
    const outerY = 142 + Math.sin(angle) * 98;
    return `M${innerX} ${innerY}L${outerX} ${outerY}`;
  });

  return (
    <>
      <circle cx="860" cy="142" r="118" fill="var(--world-glow)" opacity=".16" />
      <circle cx="860" cy="142" r="51" fill="var(--world-secondary)" opacity=".48" />
      <g fill="none" stroke="var(--world-secondary)" strokeWidth="2" opacity=".8">
        {rays.map((ray) => <path key={ray} d={ray} />)}
      </g>
      <g className="world-motif__clouds" fill="var(--world-primary)" opacity=".45">
        <path d="M0 204c110-54 185 19 288-7 105-27 158-36 254 3 98 39 166-18 265 2 103 20 163-11 242-31 99-26 184 25 391-3v152H0z" />
        <path d="M0 259c129-41 223 18 347-6 129-26 226 27 322 3 112-28 174 15 278-4 160-30 307-9 493-39v107H0z" opacity=".7" />
      </g>
      <g fill="var(--world-glow)" opacity=".7">
        <circle cx="727" cy="84" r="3" /><circle cx="961" cy="91" r="2" />
        <circle cx="1038" cy="175" r="3" /><circle cx="686" cy="159" r="2" />
        <circle cx="922" cy="43" r="2" /><circle cx="1080" cy="105" r="2" />
      </g>
    </>
  );
}

function NeonRainMotif() {
  return (
    <>
      <g fill="none" stroke="var(--world-secondary)" strokeWidth="2" opacity=".82">
        <path d="M0 228h1440M0 266h1440M0 298h1440" />
      </g>
      <g fill="var(--world-glow)" opacity=".28">
        <rect x="210" y="216" width="128" height="54" rx="4" />
        <rect x="1030" y="198" width="160" height="67" rx="4" />
      </g>
      <g fill="var(--world-secondary)" opacity=".9">
        <rect x="220" y="226" width="108" height="34" rx="3" />
        <rect x="1042" y="209" width="136" height="45" rx="3" />
      </g>
      <g stroke="var(--world-primary)" strokeWidth="2" opacity=".82">
        {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${30 + i * 61} ${i % 3 * -15}l-20 92`} />)}
      </g>
      <path d="M0 284c220-19 325 14 496 0s311-12 471 2 324 7 473-12v46H0z" fill="var(--world-glow)" opacity=".24" />
      <path d="M0 324c149-19 212-2 344-15m182 12c130-15 209-5 310-15m175 9c154-13 253-7 429-21" fill="none" stroke="var(--world-secondary)" strokeWidth="5" opacity=".72" />
    </>
  );
}

function WatchGridMotif() {
  return (
    <>
      <g fill="none" stroke="var(--world-secondary)" strokeWidth="2" opacity=".32">
        <path d="M0 0h1440v320H0zM480 0v320M960 0v320M0 106h1440M0 213h1440" />
      </g>
      <circle cx="1150" cy="155" r="65" fill="none" stroke="var(--world-glow)" strokeWidth="3" opacity=".7" />
      <g className="world-watch-clock">
        <circle cx="1150" cy="155" r="5" fill="var(--world-glow)" />
        <path d="M1150 155v-43m0 43 34 19" fill="none" stroke="var(--world-secondary)" strokeWidth="3" strokeLinecap="round" />
        <path d="M1100 155h10m80 0h10m-50-50v10m0 80v10" stroke="var(--world-secondary)" strokeWidth="3" opacity=".8" />
      </g>
      <g fill="var(--world-glow)" opacity=".18">
        <path d="M20 20h440v80H20zM500 126h440v72H500zM980 228h440v72H980z" />
      </g>
    </>
  );
}

function RingsMotif() {
  return (
    <>
      <g fill="none" stroke="var(--world-glow)" opacity=".55">
        <circle cx="1070" cy="150" r="40" strokeWidth="2" />
        <circle cx="1070" cy="150" r="72" strokeWidth="2" />
        <circle cx="1070" cy="150" r="105" strokeWidth="1.5" />
        <circle cx="1070" cy="150" r="142" strokeWidth="1" />
      </g>
      <path d="M870 150h400M1070 0v300" stroke="var(--world-secondary)" strokeWidth="1" opacity=".28" />
      <g fill="var(--world-primary)" opacity=".4">
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${930 + i * 38} ${i % 2 ? 80 : 218}h22v18h-22z`} />)}
      </g>
    </>
  );
}

function RainRooftopsMotif() {
  return (
    <>
      <g fill="var(--world-primary)" opacity=".48">
        <path d="M0 245h120v-78h58v78h82v-48h76v48h102v-99h68v99h86v-55h89v55h80v-112h71v112h90v-67h70v67h128v75H0z" />
        <path d="M965 244h60v-62h37v62h68v-97h54v97h65v-49h75v90H965z" opacity=".72" />
      </g>
      <g stroke="var(--world-secondary)" strokeWidth="2" opacity=".4">
        {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${25 + i * 49} ${i % 4 * -18}l-13 84`} />)}
      </g>
      <path d="M0 278c150-35 255 30 380 1s236 28 359 0 228 33 352 0 210 12 349-19v60H0z" fill="var(--world-glow)" opacity=".12" />
    </>
  );
}

function SteelTowersMotif() {
  return (
    <>
      <g fill="none" stroke="var(--world-primary)" strokeWidth="2" opacity=".45">
        <path d="M80 300V95l105-42v247M180 300V135l92-40v205M1040 300V72l105-38v266M1144 300V118l97-44v226M1250 300V88l110 55v157" />
        <path d="M80 128h105m-105 48h105m-105 48h105m-10-132 10 208M1040 122h105m-105 48h105m-105 48h105m-10-152 10 234" />
      </g>
      <path d="M0 270h1440v50H0z" fill="var(--world-secondary)" opacity=".08" />
      <g fill="var(--world-glow)" opacity=".15">
        <ellipse cx="450" cy="260" rx="360" ry="38" /><ellipse cx="1150" cy="240" rx="390" ry="35" />
      </g>
    </>
  );
}

function FracturedPanelsMotif() {
  return (
    <>
      <g opacity=".28">
        <path d="M110 8h420l-32 160H78z" fill="var(--world-primary)" />
        <path d="M570 24h330l31 145H600z" fill="var(--world-secondary)" />
        <path d="M960 0h390l-30 180H984z" fill="var(--world-glow)" />
        <path d="M240 198h370l-28 120H220z" fill="var(--world-secondary)" />
        <path d="M680 185h440l-45 140H700z" fill="var(--world-primary)" />
      </g>
      <path d="m760 0-44 66 35 26-61 48 44 31-69 45 26 26-72 78" fill="none" stroke="var(--world-glow)" strokeWidth="4" opacity=".68" />
      <path d="m783 0-38 66 29 24-57 48 42 32-64 44 23 25-65 76" fill="none" stroke="var(--world-secondary)" strokeWidth="1.5" opacity=".6" />
    </>
  );
}

function SkylineMotif({ warm = false }: { warm?: boolean }) {
  return (
    <>
      <g fill="var(--world-primary)" opacity=".42">
        <path d="M0 275 100 149l48 48 70-102 59 72 91-120 78 147 66-66 78 147H0z" />
        <path d="m880 278 97-166 55 58 79-124 74 119 62-53 93 166z" />
      </g>
      <g stroke="var(--world-secondary)" strokeWidth="2" opacity=".35">
        <path d="M102 154v120m117-173v173m128-160v160m529-11 83-143m188 105V60m149 119v96" />
      </g>
      {warm && <path d="M0 298c220-56 382-3 552-25s343-26 493 0 262 11 395-16v63H0z" fill="var(--world-secondary)" opacity=".1" />}
    </>
  );
}

function RainAndRedLightMotif() {
  return (
    <>
      <RainRooftopsMotif />
      <circle cx="1120" cy="80" r="33" fill="var(--world-glow)" opacity=".13" />
      <circle cx="1120" cy="80" r="7" fill="var(--world-glow)" opacity=".9" />
      <path d="M1120 80 820 220" stroke="var(--world-glow)" strokeWidth="1.5" opacity=".3" />
    </>
  );
}

function CalendarMotif() {
  return (
    <>
      <g fill="none" stroke="var(--world-secondary)" strokeWidth="1" opacity=".4">
        {Array.from({ length: 8 }, (_, i) => <path key={`v${i}`} d={`M${120 + i * 46} 84v150`} />)}
        {Array.from({ length: 5 }, (_, i) => <path key={`h${i}`} d={`M120 ${84 + i * 30}h322`} />)}
      </g>
      <g fill="var(--world-secondary)" opacity=".45">
        {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={132 + (i % 7) * 46} cy={97 + Math.floor(i / 7) * 30} r={i % 5 === 0 ? 3 : 1.5} />)}
      </g>
      <g fill="var(--world-primary)" opacity=".32">
        <path d="m760 40 95 14-20 151-95-13zM900 78l68-14 40 155-69 14zM1070 20l102 8-11 100-103-8z" />
      </g>
    </>
  );
}

function AmazonMotif() {
  return (
    <>
      <defs>
        <pattern id="world-meander" width="56" height="28" patternUnits="userSpaceOnUse">
          <path d="M0 4h16v8h12V4h16v20H28v-8H16v8H0z" fill="none" stroke="var(--world-secondary)" strokeWidth="2" opacity=".62" />
        </pattern>
      </defs>
      <path d="M0 24h1440v32H0zM0 264h1440v32H0z" fill="url(#world-meander)" />
      <g fill="var(--world-secondary)" opacity=".4">
        <path d="m980 86 5 15 16 1-12 10 4 16-13-8-13 8 4-16-12-10 16-1zM1120 132l4 12 13 1-10 8 3 13-10-7-11 7 4-13-10-8 13-1zM1240 68l4 11 12 1-9 7 3 12-10-6-10 6 3-12-9-7 12-1z" />
      </g>
      <path d="M0 218c200-60 355 24 537-8 182-33 292 21 467-7 155-25 291 19 436-10v91H0z" fill="var(--world-primary)" opacity=".2" />
    </>
  );
}

function SpeedMotif() {
  return (
    <>
      <g stroke="var(--world-secondary)" strokeWidth="3" opacity=".55">
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${50 + i * 99} 0l-190 320`} />)}
      </g>
      <g fill="var(--world-primary)" opacity=".22">
        <path d="M250 45h560l-80 20H170zM600 118h600l-120 22H480zM80 194h540l-90 18H0z" />
      </g>
      <g fill="var(--world-glow)" opacity=".65">
        <circle cx="330" cy="110" r="3" /><circle cx="721" cy="224" r="2" />
        <circle cx="970" cy="73" r="4" /><circle cx="1190" cy="252" r="3" />
      </g>
    </>
  );
}

function OceanMotif() {
  return (
    <>
      <g fill="none" stroke="var(--world-secondary)" opacity=".35">
        <path d="M0 63c180 58 240-38 421 10s236-43 399 2 260-14 620 18" />
        <path d="M0 82c180 58 240-38 421 10s236-43 399 2 260-14 620 18" />
        <path d="M0 101c180 58 240-38 421 10s236-43 399 2 260-14 620 18" />
      </g>
      <g fill="none" stroke="var(--world-glow)" strokeWidth="2" opacity=".55">
        {Array.from({ length: 15 }, (_, i) => <circle key={i} cx={120 + i * 84} cy={190 - (i % 3) * 42} r={4 + (i % 3) * 2} />)}
      </g>
      <path d="M0 283c212-46 357-1 509-22 174-24 292 14 456-7 152-20 301 8 475-21v87H0z" fill="var(--world-primary)" opacity=".27" />
    </>
  );
}

function ChaosMotif() {
  return (
    <>
      <g fill="none" stroke="var(--world-secondary)" strokeWidth="1.5" opacity=".36" transform="rotate(-5 720 160)">
        {Array.from({ length: 9 }, (_, i) => <path key={`v${i}`} d={`M${180 + i * 135} 0v320`} />)}
        {Array.from({ length: 5 }, (_, i) => <path key={`h${i}`} d={`M0 ${24 + i * 68}h1440`} />)}
      </g>
      <path d="m300 44 48 28-23 51 59 9-22 45 47 20-37 34 23 44" fill="none" stroke="var(--world-glow)" strokeWidth="4" opacity=".65" />
      <g fill="var(--world-glow)" opacity=".5">
        <rect x="880" y="46" width="54" height="4" /><rect x="927" y="73" width="42" height="3" />
        <rect x="1010" y="165" width="66" height="4" /><rect x="830" y="223" width="38" height="3" />
      </g>
    </>
  );
}

function BurstMotif() {
  return (
    <>
      <g stroke="var(--world-secondary)" strokeWidth="2" opacity=".42">
        {Array.from({ length: 22 }, (_, i) => {
          const angle = (Math.PI * 2 * i) / 22;
          return <path key={i} d={`M720 150L${720 + Math.cos(angle) * 500} ${150 + Math.sin(angle) * 310}`} />;
        })}
      </g>
      <path d="M0 282c178-50 280 10 423-16s288 19 426-7 354 8 591-26v87H0z" fill="var(--world-primary)" opacity=".28" />
      <g fill="var(--world-glow)" opacity=".55">
        <circle cx="590" cy="104" r="5" /><circle cx="815" cy="68" r="3" /><circle cx="918" cy="191" r="4" />
      </g>
    </>
  );
}

function TornPaperMotif() {
  return (
    <>
      <path d="M0 210 52 202l27 10 36-15 38 12 28-13 44 12 33-14 36 15 42-19 37 19 38-15 43 13 35-20 35 21 43-16 31 16 43-19 34 21 42-14 45 19 40-17 42 13 43-19 41 22 41-15 38 14 45-19 41 20 40-16 38 15 41-17 38 19 37-21 45 20 38-15 44 13 41-20 42 17 42-12 44 15 39-21 44 17V320H0z" fill="var(--world-primary)" opacity=".36" />
      <g stroke="var(--world-secondary)" strokeWidth="3" opacity=".52">
        <path d="M170 8v105m22-93v87M1170 0v84m22-72v63" />
      </g>
      <g fill="var(--world-glow)" opacity=".65">
        <circle cx="240" cy="158" r="4" /><circle cx="1140" cy="134" r="3" /><circle cx="1300" cy="189" r="4" />
      </g>
    </>
  );
}

function MediumMotif() {
  return (
    <>
      <g stroke="var(--world-secondary)" strokeWidth="2" opacity=".3">
        {Array.from({ length: 15 }, (_, i) => {
          const angle = (Math.PI * 2 * i) / 15;
          return <path key={i} d={`M720 160L${720 + Math.cos(angle) * 660} ${160 + Math.sin(angle) * 300}`} />;
        })}
      </g>
      <circle cx="720" cy="160" r="58" fill="var(--world-glow)" opacity=".13" />
      <path d="M0 288c225-44 359 10 540-14s310 17 479-6 275 2 421-20v72H0z" fill="var(--world-primary)" opacity=".24" />
    </>
  );
}

function MotifArt({ motifId }: { motifId: string }) {
  if (motifId === 'sun-clouds') return <SunlitMotif />;
  if (motifId === 'neon-rain') return <NeonRainMotif />;
  if (motifId === 'nine-panel-clock') return <WatchGridMotif />;
  if (motifId === 'energy-rings') return <RingsMotif />;
  if (motifId === 'rain-rooftops') return <RainRooftopsMotif />;
  if (motifId === 'red-rain') return <RainAndRedLightMotif />;
  if (motifId === 'steel-towers') return <SteelTowersMotif />;
  if (motifId === 'ash-skyline') return <SkylineMotif warm />;
  if (motifId === 'calendar-paper') return <CalendarMotif />;
  if (motifId === 'meander-stars') return <AmazonMotif />;
  if (motifId === 'diagonal-afterimages') return <SpeedMotif />;
  if (motifId === 'caustics-bubbles') return <OceanMotif />;
  if (motifId === 'fractured-panels') return <FracturedPanelsMotif />;
  if (motifId === 'glitch-grid') return <ChaosMotif />;
  if (motifId === 'comic-burst') return <BurstMotif />;
  if (motifId === 'torn-paper') return <TornPaperMotif />;
  return <MediumMotif />;
}

export default function WorldMotif({
  world,
  className = '',
}: {
  world: WorldDefinition;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`world-motif world-motif--${world.motifId} ${className}`}
      viewBox="0 0 1440 320"
      preserveAspectRatio="xMidYMid slice"
    >
      <MotifArt motifId={world.motifId} />
      <g className="world-motif__ink">
        <path d="M0 18h1440M0 302h1440M22 0v320M1418 0v320" />
      </g>
    </svg>
  );
}
