import { useCallback, useEffect, useRef, useState } from "react";
import { nextEightDays } from "../dates.js";
import Jack from "./Jack.jsx";

const TOMORROW = 1;
const WEEK = 7;
const SOCKET_Y = 110; // where the sockets sit, in pixels from the board's top

// The 8 days, Jack, and the plug on its cord.
// `column` is the day the plug rests in: 0 = today, 7 = a week from now.
export default function Switchboard({ column, canDrag, choosing, showPlug, onChoose, onWrongSocket, mood, ringing, says }) {
  const board = useRef(null);
  const frame = useRef(0);
  const position = useRef([column, SOCKET_Y]);
  const [plug, setPlug] = useState(position.current); // [column, y]
  const [width, setWidth] = useState(1280);
  const [dragging, setDragging] = useState(false);

  const moveTo = useCallback((next) => {
    position.current = next;
    setPlug(next);
  }, []);

  // Slide the plug, and the cord with it, into a socket.
  const glide = useCallback((toColumn) => {
    cancelAnimationFrame(frame.current);
    const [fromColumn, fromY] = position.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return moveTo([toColumn, SOCKET_Y]);
    const start = performance.now();
    const step = (now) => {
      const done = Math.min(1, Math.max(0, now - start) / 420);
      const eased = 1 - (1 - done) ** 3;
      moveTo([fromColumn + (toColumn - fromColumn) * eased, fromY + (SOCKET_Y - fromY) * eased]);
      if (done < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [moveTo]);

  useEffect(() => {
    glide(column);
    return () => cancelAnimationFrame(frame.current);
  }, [column, glide]);

  useEffect(() => {
    const watcher = new ResizeObserver(() => setWidth(board.current.offsetWidth));
    watcher.observe(board.current);
    return () => watcher.disconnect();
  }, []);

  function pointerPosition(e) {
    const box = board.current.getBoundingClientRect();
    return [(e.clientX - box.left) / (box.width / 8) - 0.5, e.clientY - box.top];
  }

  function grab(e) {
    if (!canDrag) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(frame.current);
    setDragging(true);
  }

  async function drop(e) {
    if (!dragging) return;
    setDragging(false);
    const socket = Math.round(position.current[0]);
    if (e.type === "pointerup" && (socket === TOMORROW || socket === WEEK)) {
      const saved = await onChoose(socket === WEEK);
      if (!saved) glide(column);
      return;
    }
    if (socket > TOMORROW) onWrongSocket();
    glide(column);
  }

  // The cord runs from Jack's left hand to the plug.
  const small = width <= 760;
  const jackLeft = small ? 16 : Math.min(40, width * 0.028);
  const jackScale = (small ? 118 : 214) / 220;
  const handX = jackLeft + 8 * jackScale;
  const handY = -72 * jackScale;
  const plugX = (plug[0] + 0.5) * (width / 8);
  const slack = Math.max(176, plug[1] + 60);
  const cord = `M${handX} ${handY} C${handX - (small ? 34 : 6)} ${slack} ${plugX} ${slack} ${plugX} ${plug[1]}`;

  return (
    <section ref={board} className="board" aria-label="The day this question rings again">
      <div className="jack-zone" style={{ paddingLeft: jackLeft }}>
        <Jack mood={mood} ringing={ringing} />
        <div className="bubble" role="status">{says}</div>
      </div>

      {showPlug && (
        <svg className="cord" aria-hidden="true">
          <path d={cord} stroke="#000" strokeWidth="13" />
          <path d={cord} stroke="#f0ff1c" strokeWidth="7" />
        </svg>
      )}

      <ol className="days">
        {nextEightDays().map((day, i) => {
          const lit = choosing && (i === TOMORROW || i === WEEK);
          const over = lit && dragging && Math.round(plug[0]) === i;
          return (
            <li key={i} className={`day${choosing && !lit && i !== column ? " day-dim" : ""}`}>
              <span className="day-name">{day.name}</span>
              <span className="day-date">{day.date}</span>
              <span className={`socket${lit ? " socket-lit" : ""}${over ? " socket-over" : ""}`} />
            </li>
          );
        })}
      </ol>

      {/* Dragging is a second way to choose. The two buttons do the same, so
          keyboards and screen readers skip the plug. */}
      {showPlug && (
        <div
          className={`plug${canDrag ? " plug-live" : ""}`}
          aria-hidden="true"
          style={{ transform: `translate(${plugX}px, ${plug[1]}px)` }}
          onPointerDown={grab}
          onPointerMove={(e) => dragging && moveTo(pointerPosition(e))}
          onPointerUp={drop}
          onPointerCancel={drop}
        >
          <span />
        </div>
      )}
    </section>
  );
}
