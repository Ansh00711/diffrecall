import { useEffect, useRef } from "react";

const MOUTHS = {
  happy: "M100 150C104 178 142 178 146 150Z",
  talking: "M116 160A8 8 0 1 0 132 160A8 8 0 1 0 116 160Z",
  calm: "M102 154C110 168 134 168 142 154",
  asleep: "M104 160H140",
  sad: "M104 166C112 154 132 154 140 166",
};

export default function Jack({ mood, ringing }) {
  const body = useRef(null);
  const pupils = useRef(null);

  // His eyes follow the mouse. This changes the drawing directly instead of
  // using state, so React doesn't redraw the page on every mouse move.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    function look(e) {
      const box = body.current.getBoundingClientRect();
      const x = e.clientX - (box.left + box.width / 2);
      const y = e.clientY - (box.top + box.height * 0.34);
      const distance = Math.hypot(x, y) || 1;
      const reach = Math.min(9, distance / 14);
      pupils.current.setAttribute("transform", `translate(${(x / distance) * reach} ${(y / distance) * reach})`);
    }
    window.addEventListener("pointermove", look);
    return () => window.removeEventListener("pointermove", look);
  }, []);

  const eyes = mood === "happy" || mood === "asleep" ? mood : "open";
  const move = mood === "happy" ? " jack-hop" : ringing ? " jack-ring" : "";

  return (
    <svg ref={body} className={`jack${move}`} viewBox="0 0 220 250" role="img" aria-label={`Jack, the switchboard operator, ${mood}`}>
      <g fill="none" stroke="#000" strokeWidth="9">
        <path d="M80 200V246H60M140 200V246H160" />
        <path d="M30 150L8 178M190 150L214 178" strokeLinecap="round" />
        <path d="M26 92C26 -2 194 -2 194 92" />
      </g>
      <rect x="30" y="40" width="160" height="160" fill="#fe7141" />
      <rect x="30" y="40" width="160" height="82" fill="#000" />
      <rect x="30" y="40" width="160" height="160" fill="none" stroke="#000" strokeWidth="7" />
      <rect x="12" y="68" width="24" height="50" fill="#f0ff1c" stroke="#000" strokeWidth="6" />
      <rect x="184" y="68" width="24" height="50" fill="#f0ff1c" stroke="#000" strokeWidth="6" />
      <path d="M24 118C24 158 44 168 74 168" fill="none" stroke="#000" strokeWidth="6" />
      <rect x="70" y="160" width="20" height="15" />
      <g className="jack-lids" opacity={eyes === "open" ? 1 : 0}>
        <circle cx="82" cy="84" r="20" fill="#fff" />
        <circle cx="138" cy="84" r="20" fill="#fff" />
        <g ref={pupils}>
          <circle cx="82" cy="84" r="9" />
          <circle cx="138" cy="84" r="9" />
        </g>
      </g>
      <g fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round">
        {eyes === "happy" && <path d="M64 92C70 70 94 70 100 92M120 92C126 70 150 70 156 92" />}
        {eyes === "asleep" && <path d="M64 84C70 96 94 96 100 84M120 84C126 96 150 96 156 84" />}
      </g>
      <path
        d={MOUTHS[mood]}
        fill={mood === "happy" || mood === "talking" ? "#000" : "none"}
        stroke="#000"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
