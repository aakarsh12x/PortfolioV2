import { useEffect, useRef } from "react";
import { useTimeOfDay } from "./TimeOfDay";
import motion from "./ProjectArt.module.css";

// All three scenes share a 192 × 144 pixel grid. The middle 120 units stay
// visible when the artwork is cropped beside the project list on tablets.
function Cloud({ x, y, shade }: { x: number; y: number; shade: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="currentColor" d="M0 14h6v-3h4V9h6V6h3V3h4V1h9v2h4v4h3V5h6v2h5v4h5v2h6v2H0Z" />
      <path fill={shade} d="M5 15v-1h6v-2h6v-2h5v2h4V9h4V7h3v3h5v2h6v-1h4v2h6v2h-9v1H16v-1ZM-5 16h7v1h-7Zm49 2h12v1H44Z" />
    </g>
  );
}

function Pine({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  const { night } = useTimeOfDay();
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path fill="currentColor" d="M-1-23h2v4h1v3h2v2H2v1h2v2h2v2H4v2h2v2h2v2H2v3h-4v-3h-6v-2h2v-2h2v-2h-2v-2h2v-2h2v-1h-2v-2h2v-3h1Z" />
      <path fill={night ? "#96bdff" : "#acf28f"} opacity=".3" d="M0-23h1v4h1v3h2v1H1v-2H0Zm2 10h2v2h2v1H3v-2H2Zm2 6h2v2h2v1H5v-2H4Z" />
    </g>
  );
}

function Trace() {
  const { night } = useTimeOfDay();
  return (
    <>
      <defs>
        <linearGradient id="trace-sky" x2="0" y2="1">
          <stop stopColor={night ? "#131a51" : "#358ee3"} />
          <stop offset=".55" stopColor={night ? "#8771bc" : "#a4e6ff"} />
        </linearGradient>
      </defs>
      <path fill="url(#trace-sky)" d="M0 0h192v144H0Z" />
      <g color={night ? "#5c66a7" : "#fffef3"} className={motion.clouds}>
        <Cloud x={-7} y={16} shade={night ? "#404e8c" : "#c8eeff"} />
        <Cloud x={19} y={23} shade={night ? "#404e8c" : "#c8eeff"} />
        <Cloud x={116} y={5} shade={night ? "#404e8c" : "#c8eeff"} />
        <Cloud x={161} y={29} shade={night ? "#404e8c" : "#c8eeff"} />
        <path fill="currentColor" d="M64 13h12v1H64Zm15-1h5v1h-5Zm18 6h14v1H97Zm-84 21h60v2H13ZM145 27h10v1h-10Z" />
      </g>
      <path className={motion.birds} fill={night ? "#111638" : "#3774b2"} d="M24 13h3v1h2v1h1v-2h2v-1h3v1h-2v1h-1v1h-1v2h-3v-2h-2v-1h-2Zm13-5h2v1h2V8h1V7h3v1h-2v2h-1v1h-2v-1h-2V9h-1Z" />

      {/* Snowcaps, distant foothills and pine forest. */}
      <path fill={night ? "#36438c" : "#639ed7"} d="M0 55h8v-4h6v-3h4v-3h4v3h5v5h5v3h3v-3h4v-4h3v-4h4v-3h4v3h4v3h4v4h5v4h53v-4h5v-5h5v-5h4v-3h4v4h3v4h5v4h4v-3h4v-3h4v-4h4v-4h5v4h3v4h5v5h5v4h4v-3h5v-3h7v50H0Z" />
      <path fill={night ? "#a9bdf6" : "#f5fbff"} d="M12 53v-2h2v-3h4v-3h4v3h4v5h-4v-2h-4v2h-3v2h-5v-2Zm23 3v-3h4v-4h3v-4h4v-3h4v3h4v3h4v4h-6v-2h-4v3h-5v-1h-2v4h-3v2h-5v-2Zm111-5v-3h4v-3h4v-4h4v-4h5v4h3v4h4v5h-4v-2h-3v-2h-4v4h-4v-1h-3v3h-6v3h-4v-4Z" />
      <path fill={night ? "#27366c" : "#377fa7"} d="M0 51h6v3h7v3h4v3h12v3h5v3h8v2h5v4h72v-8h10v-3h13v-3h9v-2h11v-2h9v2h8v-3h8v-4h5v63H0Z" />
      <path fill={night ? "#182656" : "#22687c"} d="M0 65h11v3h11v4h11v3h16v4h74v-8h17v-4h16v-2h18v-3h11v-2h7v46H0Z" />
      <g color={night ? "#122044" : "#15596b"}>
        {[0, 7, 13, 21, 29, 40, 45, 53, 139, 149, 153, 162, 169, 177, 182, 190].map((x, i) => (
          <Pine key={x} x={x} y={86 + (i % 3) * 3} size={1 + (i % 2) * 0.25} />
        ))}
      </g>
      <path fill={night ? "#0b1336" : "#113e51"} d="M0 75h19v5h20v3h116v-5h37v34H0Z" />
      <g color={night ? "#0b1336" : "#113e51"}>
        <Pine x={4} y={90} size={2.25} />
        <Pine x={34} y={100} size={1.5} />
        <Pine x={166} y={91} size={1.5} />
        <Pine x={192} y={98} size={2.75} />
      </g>

      {/* Wooden tabletop, shadow and braided mouse cable. */}
      <path fill={night ? "#613653" : "#cf7750"} d="M0 98h192v46H0Z" />
      <path fill={night ? "#995255" : "#f5aa63"} d="M0 98h192v9H0Zm0 11h192v11H0Zm0 14h192v13H0Z" />
      <path fill={night ? "#ce795e" : "#ffcf83"} d="M0 98h192v2H0Zm0 11h192v1H0Zm0 14h192v2H0ZM6 103h23v1H6Zm21 29h18v1H27Zm135-18h27v1h-27Z" />
      <path fill={night ? "#502945" : "#994549"} d="M0 108h192v1H0Zm0 13h192v2H0Zm0 16h192v2H0Z" />
      <path fill={night ? "#2b1c39" : "#743c48"} d="M30 111v-5h11v-4h78v3h18v6h-13v4h5v5h4v9h-7v3H31v-3h9v-4h8v-6h7v-6H30Zm100 14h3v-3h24v7h-27Z" />
      <path fill="none" stroke="#341f36" strokeWidth="2" d="M120 104v-6h12v-4h10v-3h9v4h4v10h-3v4h-4v9" />

      {/* Compact CRT case and recessed phosphor screen. */}
      <path fill="#231d36" d="M61 27h71v3h3v68h-3v5h-6v5h-11v2H58v-2h-4v-5h-5v-3H46V37h3v-3h4v-3h4v-2h4Z" />
      <path fill="#a08085" d="M61 29h70v3h2v64h-3v4h-6v4h-10v4H61Z" />
      <path fill="#ffe3ae" d="M61 29h70v3h-4v2h-5v2H51v-1h5v-2h5Z" />
      <path fill="#755875" d="M122 39h3v47h-3Zm5-2h2v46h-2Zm-9 61h7v3h-7v4h-7v3H62v-7h56Z" />
      <path fill="#d7a48b" d="M51 36h68v62h-3v3H52v-3h-4V38h3Z" />
      <path fill={night ? "#e4d4cd" : "#ffefd0"} d="M51 36h65v2h2v57h-3v3H52v-2h-4V38h3Z" />
      <path fill={night ? "#fff2d6" : "#fff9df"} d="M48 38h3v-3h65v3H51v57h-3Z" />
      <path fill="#bc8f85" d="M56 41h54v2h3v35h-3v3H56v-3h-3V44h3Z" />
      <path fill="#6d556a" d="M56 41h54v3H58v34h-5V44h3Z" />
      <path fill="#241e37" d="M60 44h47v2h3v30h-3v3H60v-2h-3V46h3Z" />
      <path fill="#126072" d="M62 47h43v2h2v25h-2v2H62v-2h-2V49h2Z" />
      <path fill="#163c52" d="M62 47h43v2h2v19H67v-2h-7V49h2Z" />
      <path fill="#195066" d="M60 60h47v6H60Z" />
      <path fill="#328997" d="M64 49h14v2H66v3h-3v5h-1v-8h2Z" />
      <g className={motion.search}>
        <g className={motion.lens}>
          <path fill="#6ef8cf" d="M77 52h10v2h3v3h2v9h-2v2h2v2h3v2h2v3h-4v-2h-3v-2h-2v-2h-3v1h-8v-2h-3v-3h-2v-8h2v-3h3Zm1 3v2h-2v8h2v2h8v-2h2v-8h-2v-2Z" fillRule="evenodd" />
          <path fill="#efffeb" d="M77 52h10v2H77Zm-3 2h3v3h-3Zm-2 3h2v7h-2Zm7 0h5v1h-3v2h-2Z" />
        </g>
        <path className={motion.glint} fill="#efffeb" d="M98 55h2v2h2v2h-2v2h-2v-2h-2v-2h2Z" />
      </g>
      <g className={motion.answer} data-end="">
        <path fill="#ff9170" d="M74 54h7v3h4v-3h7v3h3v6h-3v3h-3v2h-3v3h-5v-3h-3v-2h-3v-3h-3v-6h2Z" />
        <path fill="#ffc882" d="M74 57h5v2h-3v3h-2Z" />
        <path fill="#efffeb" d="M98 53h2v2h2v2h-2v2h-2v-2h-2v-2h2ZM67 64h2v2h2v2h-2v2h-2v-2h-2v-2h2Z" />
      </g>
      <path fill="#74536a" d="M81 87h30v4H81Zm-20 14h48v3H61Z" />
      <path fill="#1f253c" d="M82 87h29v2H82ZM55 86h8v7h-8Z" />
      <path fill="#ff713a" d="M56 86h6v5h-6Z" />
      <path fill="#ffd164" d="M56 86h6v2h-6Z" />
      <path className={motion.indicator} fill="#86c89e" d="M107 94h4v2h-4Z" />

      {/* Keyboard and mouse. */}
      <path fill="#2d2438" d="M57 111h67v3h3v4h3v4h2v7h-4v2H44v-2h-2v-7h3v-4h4v-4h4v-3Z" />
      <path fill="#bf8f83" d="M55 113h68v3h2v4h3v4h2v3h-3v2H46v-2h-2v-4h4v-4h4v-3h3Z" />
      <path fill={night ? "#ccb7bb" : "#ffedca"} d="M55 113h68v3h2v4h3v5H45v-3h4v-3h3v-3h3Z" />
      <path fill="#88626d" d="M55 114h66v3H55Zm-3 3h71v3H52Zm-2 3h75v3H50Z" />
      <path stroke={night ? "#e4d4cd" : "#ffefd0"} strokeWidth="2" strokeDasharray="5 1" d="M55 115h66m-69 3h71m-73 3h75" />
      <path fill={night ? "#e4d4cd" : "#ffefd0"} d="M72 120h33v2H72Z" />
      <path fill="#ff7439" d="M55 114h5v2h-5Zm60 6h10v2h-10Z" />
      <path fill="#2d2438" d="M140 112h12v2h4v3h2v9h-2v3h-17v-3h-3v-10h4Z" />
      <path fill="#c59086" d="M141 114h10v2h3v2h2v7h-2v2h-13v-2h-3v-7h3Z" />
      <path fill={night ? "#f7d6ad" : "#fff1cc"} d="M141 114h10v2h3v6h-2v2h-12v-2h-2v-4h3Z" />
      <path fill="#795566" d="M139 118h14v1h-14Zm7-4h1v4h-1Z" />

      {/* Coffee and a trailing plant. */}
      <path fill={night ? "#2b1c39" : "#743c48"} d="M9 115h28v3H9Z" />
      <path fill="#25223b" d="M14 96h4v-5h21v22h-3v4H21v-3h-3v-3h-5v-3h-2V99h3Zm0 4v6h4v-6Z" fillRule="evenodd" />
      <path fill="#f66d3d" d="M20 95h17v17h-3v2H22v-2h-2Zm-7 4h5v1h-4v6h4v2h-5Z" />
      <path fill="#ffbc64" d="M20 93h17v2H20Zm0 4h3v13h-3Z" />
      <g stroke="#fff6dd" strokeWidth="2" fill="none">
        <path className={motion.steam} d="M25 88v-4h-3v-5h3v-4" />
        <path className={motion.steam} d="M31 88v-4h3v-5h-3v-2" />
      </g>
      <path fill="#512a42" d="M159 89h27v8h-3v14h-3v4h-15v-4h-3V97h-3Z" />
      <path fill="#d87042" d="M161 91h23v4h-3v15h-3v2h-11v-2h-3V95h-3Z" />
      <path fill="#ffb554" d="M161 91h17v3h-17Zm4 7h4v11h-4Z" />
      <path fill={night ? "#153354" : "#1d4840"} d="M155 85v-9h9v4h4V68h9v-4h8v7h-3v4h-3v7h5v-5h8v7h-4v4h-9v5h-13v-4h-7v-4Z" />
      <path fill={night ? "#397697" : "#6abb58"} d="M152 73h8v3h4v4h4v6h-8v-4h-5v-5h-3Zm16-8h6v5h2v7h-5v-6h-3Zm7 19v-7h4v-7h3v-5h7v6h-3v4h-4v4h-3v5Zm4 2v-4h5v-4h8v3h-5v5Z" />
      <path fill={night ? "#88b9cf" : "#c7e879"} d="M152 73h8v3h4v2h-6v-2h-6Zm28 0v-4h3v-5h6v3h-4v6Z" />
    </>
  );
}

export function ProjectArt({ name, frozen = false }: { name: string; frozen?: boolean }) {
  const scene = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = scene.current;
    if (!svg || frozen) return;
    let visible = false;
    const update = () => {
      svg.dataset.playing = String(visible && !document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(svg);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [frozen]);

  function react(svg: SVGSVGElement) {
    if (svg.dataset.playing === "true" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.dataset.reacting = "true";
    }
  }

  return (
    <svg
      ref={scene}
      className={motion.scene}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") react(event.currentTarget);
      }}
      onPointerDown={(event) => react(event.currentTarget)}
      onAnimationEnd={(event) => {
        if (event.target instanceof SVGElement && event.target.hasAttribute("data-end")) {
          delete event.currentTarget.dataset.reacting;
        }
      }}
      width="100%"
      height="100%"
      viewBox="0 0 192 144"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {name === "Yuno" ? <Yuno /> : name === "Meerkat" ? <Meerkat /> : <Trace />}
    </svg>
  );
}

function House({ x, y, color }: { x: number; y: number; color: string }) {
  const { night } = useTimeOfDay();
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill={night ? "#223351" : "#589a58"} d="M-4 5h21v11H-4Z" />
      <path fill={night ? "#5f4869" : "#b27954"} d="M1 6h16v9H1Z" />
      <path fill={night ? "#f4b975" : "#fff0b0"} d="M5 4h11v10H5Z" />
      <path fill={color} d="M0 4h2V2h2V0h11v2h2v2h1v4H0Z" />
      <path fill={night ? "#1d2044" : "#633d47"} d="M0 4h2V2h2v6H0Zm0 4h18v1H0Zm7 3h3v4H7Zm5 0h2v2h-2Z" />
      <path fill={night ? "#ccacb1" : "#ffdc9f"} d="M5 1h9v1H5Z" />
    </g>
  );
}

function Yuno() {
  const { night } = useTimeOfDay();
  return (
    <>
      <defs>
        <pattern id="town" width="96" height="72" patternUnits="userSpaceOnUse">
          <path fill={night ? "#395884" : "#a5d870"} d="M0 0h96v72H0Z" />
          <path fill={night ? "#2a4768" : "#88c360"} d="M4 34h35v29H4ZM57 6h30v16H57Z" />
          <path fill={night ? "#b391a0" : "#ffe1a3"} d="M0 26h96v7H0Zm0 40h96v6H0ZM44 0h7v72h-7ZM91 0h5v72h-5Z" />
          <path fill={night ? "#d1aea7" : "#fff7bd"} d="M0 26h44v2H0Zm51 0h40v2H51ZM0 66h44v2H0Zm51 0h40v2H51ZM49 0h2v26h-2Zm0 33h2v33h-2Z" />
          <House x={19} y={8} color={night ? "#b25856" : "#ee6f45"} />
          <House x={56} y={46} color={night ? "#44427e" : "#53568c"} />
          <House x={72} y={5} color={night ? "#b0604c" : "#e88a47"} />
          <g color={night ? "#112843" : "#237351"}>
            <Pine x={9} y={21} size={0.75} />
            <Pine x={60} y={19} size={0.75} />
            <Pine x={82} y={58} size={1} />
            <Pine x={11} y={58} size={0.75} />
            <Pine x={24} y={51} size={1} />
            <Pine x={32} y={56} size={0.75} />
          </g>
          <path fill="#fff4a4" d="M16 58h2v2h-2Zm4-3h2v2h-2Zm4 4h2v2h-2Zm58-27h2v2h-2Z" />
        </pattern>
        <path id="river" d="M182-10v26h-8v7h-7v9h-9v6h-10v6h-28v7H77v6H51v5H39v5H29v8H19v20h6v8h8v9h9v13h-6v9h-8v12" />
      </defs>
      <path fill="url(#town)" d="M0 0h192v144H0Z" />
      <g fill="none" strokeLinejoin="bevel">
        <use href="#river" stroke={night ? "#234565" : "#7eb465"} strokeWidth="37" />
        <use href="#river" stroke={night ? "#668ebb" : "#ffe296"} strokeWidth="30" />
        <use href="#river" stroke={night ? "#499fdb" : "#8fe5fc"} strokeWidth="26" />
        <use href="#river" stroke={night ? "#216eb8" : "#42b8ea"} strokeWidth="22" />
        <use href="#river" stroke={night ? "#204892" : "#2895d5"} strokeWidth="13" />
      </g>
      <path className={motion.water} fill={night ? "#97c7ff" : "#d7f7fe"} d="M173 6h10v1h-10Zm4 8h5v1h-5Zm-17 12h8v1h-8Zm-3 6h4v1h-4ZM29 68h11v1H29Zm6 5h10v1H35Zm-22 4h6v1h-6Zm17 35h9v1h-9Zm4 7h12v1H34Zm-5 16h7v1h-7Z" />
      <path fill="#733f40" d="M0 83h39v12H0Zm134-57h14v37h-14Z" />
      <path fill="#eca15b" d="M0 84h39v8H0Zm136-58h11v37h-11Z" />
      <path fill="none" stroke="#fdd584" strokeDasharray="3 1" strokeWidth="7" d="M0 87h39m102-61v37" />

      {/* A courier takes the bridge and turns twice before reaching the pin. */}
      <path className={motion.route} fill="none" stroke="#cc5338" strokeWidth="2" strokeDasharray="4 4" d="M0 87h47v14h48v7" />
      <g className={motion.courier} data-end="">
        <path fill="#38213d" d="M-7-3h2v-2h10v2h2v6H5v2H-5V3h-2Z" />
        <path fill="#ff9335" d="M-6-3H5v1h1v4H5v1H-6Z" />
        <path fill="#244c72" d="M1-3h3v6H1Zm-6 0h2v6h-2Z" />
        <path fill="#d2fcff" d="M2-3h2v3H2Z" />
        <path fill="#fff3b2" d="M5-3h1v2H5Zm0 4h1v2H5Z" />
      </g>

      {/* A faceted enamel pin, casting a shadow on the junction. */}
      <path className={motion.signal} fill="none" stroke="#fff8dc" strokeWidth="2" d="M78 101h35v2h9v4h5v5h-5v4h-9v2H78v-2h-9v-4h-5v-5h5v-4h9Z" />
      <path className={motion.shadow} fill={night ? "#0a133a" : "#215353"} opacity=".55" d="M72 106h6v-3h29v3h7v5h-7v3H78v-3h-6Z" />
      <g className={motion.pin}>
        <path fill="#742737" d="M86 18h20v3h8v4h6v6h5v8h3v21h-3v8h-4v6h-4v6h-4v6h-4v5h-4v5h-4v6h-3v5h-5v-5h-3v-6h-4v-5h-4v-5h-4v-6h-4v-6h-4v-6h-4v-8h-3V39h3v-8h5v-6h6v-4h9Z" />
        <path fill="#dc3a34" d="M86 20h20v3h7v4h5v6h5v7h3v19h-3v8h-4v6h-4v6h-4v6h-4v5h-4v5h-4v5h-3v3h-1v-3h-3v-5h-4v-5h-4v-5h-4v-6h-4v-6h-4v-6h-4v-8h-3V40h3v-7h5v-6h5v-4h8Z" />
        <path fill="#ff6438" d="M86 20h20v3h7v4h4v9h4v22h-4v7h-4v6h-5v6h-5v7h-5v7h-4v4h-6v-5h-4v-5h-4v-6h-4v-6h-4v-6h-4v-8h-3V40h3v-7h5v-6h5v-4h8Z" />
        <path fill="#ffc377" d="M86 21h20v2H90v3h-9v4h-4v4h-4v-7h5v-4h8ZM68 37h4v6h-4Z" />
        <path fill="#bd3734" d="M87 34h18v4h5v5h3v13h-3v5h-5v4H87v-4h-5v-5h-3V43h3v-5h5Z" />
        <path fill="#ffcf8a" d="M88 38h16v3h5v4h2v11h-3v5h-4v2H88v-2h-4v-5h-3V45h2v-4h5Z" />
        <path fill="#fff8dc" d="M89 38h14v3h5v11h-3v5h-4v2H87v-3h-4V45h2v-4h4Z" />
      </g>
    </>
  );
}

function Meerkat() {
  const { night } = useTimeOfDay();
  return (
    <>
      <defs>
        <linearGradient id="meerkat-sunset" x2="0" y2="1">
          <stop stopColor={night ? "#161d50" : "#aa6289"} />
          <stop offset=".34" stopColor={night ? "#674c95" : "#fe8c61"} />
          <stop offset=".65" stopColor={night ? "#ff9e80" : "#ffcc72"} />
        </linearGradient>
      </defs>
      <path fill="url(#meerkat-sunset)" d="M0 0h192v144H0Z" />
      <g color={night ? "#373668" : "#ef8c81"} className={motion.clouds}>
        <Cloud x={-12} y={14} shade={night ? "#785991" : "#ffb678"} />
        <Cloud x={132} y={18} shade={night ? "#785991" : "#ffb678"} />
      </g>
      <path fill={night ? "#9d72a5" : "#ffbc79"} d="M17 43h39v2H17Zm31-12h18v1H48Zm57-18h39v2h-39Zm-11 4h20v1H94Zm43 30h27v2h-27ZM4 51h19v2H4Z" />
      <path fill={night ? "#ffeac7" : "#fff6aa"} d="M44 48h17v2h6v3h4v4h3v6h2v17h-2v6h-3v4H35v-4h-3v-6h-2V63h2v-6h3v-4h4v-3h5Z" />
      <path fill={night ? "#ec9b97" : "#ffbe6c"} d="M19 68h26v1H19Zm25 9h39v2H44Zm-23 6h55v3H21Z" />
      <path className={motion.birds} fill={night ? "#191736" : "#713e58"} d="M56 31h4v2h2v1h1v-2h2v-1h3v2h-3v2h-2v2h-2v-2h-2v-2h-3Zm15-7h3v1h1v1h1v-2h3v1h-2v2h-1v1h-2v-2h-3Z" />

      {/* The mesas recede through three layers of evening light. */}
      <path fill={night ? "#985884" : "#e57354"} d="M0 59h9v4h4v13h4v4h11v4h12v4h20v-2h7v-4h4V68h3v-5h6v5h4v7h6v6h42v-7h5v-5h4V56h14v5h4v11h7v6h8v4h18v62H0Z" />
      <path fill={night ? "#613f78" : "#b95051"} d="M0 75h6v7h12v5h8v4h11v4h16v2h16v2h45v-5h12v-4h12v-6h14v-5h8V67h6V54h3V43h16v20h7v81H0Z" />
      <path fill={night ? "#3a315d" : "#7d3950"} d="M0 92h20v4h10v5h14v4h19v4h24v6h46V99h14v-5h14v-7h15v-9h16v66H0Z" />
      <path fill={night ? "#201934" : "#482841"} d="M0 134h13v-4h10v-4h8v-5h9v-4h18v-3h12v-4h64v3h17v2h13v4h12v4h16v21H0Z" />
      <path fill={night ? "#613a56" : "#a74b42"} d="M31 126v-5h9v-4h18v-3h12v-4h64v3h16v3h13v3h8v3h-20v-2h-17v-2H94v3H74v4H54v-2H42v3Z" />
      <path fill={night ? "#b76060" : "#fb9756"} d="M44 117h14v-3h12v-4h40v5H79v3H65v2H44Zm-13 5h10v2H31Zm89-8h21v1h-21Zm28 2h10v2h-10Z" />
      <path fill="#391f37" d="M60 118h12v-4h65v5h10v4H64v-2h-4Z" />

      {/* Tail, back, striped coat, chest and tucked front paws. */}
      <g className={motion.tail}>
        <path fill="#351e34" d="M118 105h18v3h12v-3h5v-5h4v-6h6v8h-2v7h-4v5h-6v3h-33Z" />
        <path fill="#bb6233" d="M122 107h10v2h8v2h10v-2h4v5h-30Z" />
      </g>
      <path fill="#351e34" d="M91 52h28v15h3v9h4v9h3v9h3v16h-3v7H82v-6h7v-3h6V97h-3V85h-4V70h3Z" />
      <path fill="#bd6238" d="M94 55h22v14h3v9h4v9h3v9h3v13h-3v5H93v-3h6V90h-4V78h-4v-9h3Z" />
      <path fill="#f7a341" d="M93 56h18v10h4v9h3v10h4v17h-4v8H99V95h-4V83h-4V68h2Z" />
      <path fill="#7c3e39" d="M114 72h5v5h-6v3h-4v-5h5Zm4 10h5v6h-6v3h-4v-6h5Zm4 11h6v6h-7v3h-6v-6h7Z" />
      <path fill="#fff0a4" d="M93 58h7v10h-3v12h4v11h4v13h-6v-7h-4V85h-4V69h2Z" />
      <path fill="#4a2333" d="M99 78h5v6h-4v5h-6v-3h-4v-4h-3v-3h-5v-3h-3v-6h7v3h5v3h4v5h4Zm-4 31h10v-7h3v7h6v4h-10v3h-9v-2h-8v-2h8Z" />
      <path fill="#ed943a" d="M99 75h6v7h-5v4h-6v-5h5Z" />

      {/* Inquisitive profile, dark eye patch and rim-lit ear. */}
      <g className={motion.head}>
        <path fill="#351e34" d="M88 27h24v3h5v5h4v-2h8v3h3v11h-4v5h-8v6h-7v5H83v-3h-6v-4h-6v-5h-4v-8h8v-4h5v-6h4v-3h4Z" />
        <path fill="#c56932" d="M89 30h21v3h5v5h6v12h-4v6h-7v4H83v-3h-5v-4h-5v-9h6v-4h4v-5h6Z" />
        <path fill="#ffa844" d="M89 30h20v3h4v6h4v11h-5v5H90v-3H78V41h5v-6h6Z" />
        <path fill="#ffe391" d="M89 30h15v3H90v3h-5v6h-5v-3h3v-5h6Zm-9 13h11v5h8v4h12v5h-7v3H84v-3h-5v-3h-5v-7h6Z" />
        <path fill="#fff2b8" d="M79 44h8v3h-5v3h-6v4h-5v-7h8Z" />
        <path fill="#612e30" d="M91 37h12v3h4v5h4v6H94v-3h-6v-8h3Zm28 2h4v-3h5v4h2v5h-4v4h-6v-5h-1Z" />
        <path fill="#221831" d="M67 43h10v6h-3v3h-7Zm15 10h7v2h-7Zm7-2h3v2h-3Z" />
        <path fill="#fff7d5" d="M69 44h4v2h-4Z" />
        <path fill="#ffbf54" d="M122 34h7v3h-7Z" />
        <g className={motion.eye}>
          <path fill="#221831" d="M94 38h7v3h2v6h-2v2h-7v-2h-3v-6h3Z" />
          <path fill="#fff7d5" d="M93 39h4v4h-4Zm6 6h2v2h-2Z" />
        </g>
      </g>
      <g className={motion.leaf} data-end="">
        <path fill="#9d412f" d="M-6-4h7v2h3v2h1v3h3v2H2V4h-6V2h-2Z" />
        <path fill="#ffd554" d="M-6-5h6v2h3v2h2v4H0V2h-4V0h-2Z" />
        <path fill="#ff8544" d="M-4-3h2v2h3v2h3v1H0V0h-4Z" />
      </g>
    </>
  );
}
