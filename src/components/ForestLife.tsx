import styles from "./ForestLife.module.css";

export function Robin() {
  return (
    <svg className={styles.bird} viewBox="0 0 30 21" shapeRendering="crispEdges" aria-hidden>
      <path fill="#7e3a23" d="M10 16h2v4h-1v1H8v-1h2zm6 0h2v4h-1v1h-3v-1h2z"/>
      <g className={styles.breast}>
        <path className={styles.tail} fill="#372836" d="M18 12h5v-2h3V8h4v4h-2v2h-3v2h-8z"/>
        <path fill="#372836" d="M6 3h2V2h6v1h2v2h2v2h2v2h2v6h-2v2h-3v2H9v-1H7v-2H5v-4H4V6h2z" />
        <path fill="#fff3cb" d="M6 9h10v2h3v5h-3v2h-6v-1H8v-2H6z" />
        <path fill="#d96324" d="M5 6h2V4h2V3h4v1h2v3h2v6h-4v2H8v-1H6v-3H5z"/>
        <path fill="#ff9939" d="M7 5h6v2H8v5h4v1H7z" />
        <path fill="#ffca36" d="M0 9h2V8h3v3H2v-1H0z" />
        <path className={styles.eye} fill="#1d1728" d="M7 7h3v3H7z"/>
        <path fill="#fff" d="M7 7h1v1H7z"/>
        <path fill="#705050" d="M14 5h2v2h2v2h2v2h2v3h-3v2h-3v-2h-3v-3h2z"/>
        <path fill="#383048" d="M15 10h3v2h3v2h-4v-1h-2z"/>
        <path fill="#ffdaa2" d="M15 9h3v1h-3zm3 1h2v1h-2z"/>
      </g>
    </svg>
  );
}

export function Mushrooms() {
  return (
    <svg className={styles.caps} viewBox="0 0 35 28" shapeRendering="crispEdges" aria-hidden>
      <g className={styles.large}>
        <path fill="#573131" d="M9 13h9v12H9z"/>
        <path fill="#f6c986" d="M10 14h7v10h-7z"/>
        <path fill="#fff3c9" d="M10 19h4v5h-4z"/>
        <path fill="#a52c22" d="M2 9h2V6h2V4h3V2h9v2h3v2h2v3h2v6h-2v2H4v-2H2z"/>
        <path fill="#f55928" d="M4 10h2V7h2V5h3V4h6v1h3v3h2v2h1v4H4z"/>
        <path fill="#fff6d3" d="M7 8h4v4H7zm6-4h4v3h-4zm5 5h3v3h-3z"/>
      </g>
      <g className={styles.small}>
        <path fill="#633521" d="M23 18h7v8h-7z"/>
        <path fill="#ffdf9f" d="M24 21h4v4h-4z"/>
        <path fill="#b13c23" d="M19 17h2v-3h3v-2h6v2h2v3h2v4H19z"/>
        <path fill="#ff8c1f" d="M20 18h2v-3h3v-2h4v2h2v3h2v2H20z"/>
        <path fill="#ffefcd" d="M23 16h3v2h-3zm5-2h2v2h-2z"/>
      </g>
      <path fill="#398149" d="M0 21h4v2h2v-4h2v4h3v2h6v-3h2v3h2v-2h2v3h5v-2h3v-2h3v3h-3v2H5v-2H3v-2H0z"/>
      <path fill="#8cbf43" d="M2 21h2v2H2zm9 4h4v2h-4zm6-3h2v2h-2zm13 2h2v2h-2z"/>
    </svg>
  );
}
