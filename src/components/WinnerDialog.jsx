import { useEffect, useRef } from "react";
import { Trophy } from "lucide-react";

const COLORS = ["#FF6B4A", "#DCF250", "#5C8BF0", "#FFFFFF"];
const between = (min, max) => min + Math.random() * (max - min);
const CONFETTI = Array.from({ length: 110 }, (_, i) => ({
  left: `${between(0, 100)}%`,
  width: `${between(6, 13)}px`,
  height: `${between(10, 18)}px`,
  background: COLORS[i % COLORS.length],
  "--sway": `${between(-90, 90)}px`,
  "--spin": `${between(360, 1080)}deg`,
  animationDelay: `${between(0, 1800)}ms`,
  animationDuration: `${between(2400, 4200)}ms`,
}));

// `winners` holds more than one row only when the top spot is a complete tie.
export default function WinnerDialog({ winners, played, total, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  const { wins, losses, pf, pa } = winners[0];
  const diff = pf - pa;

  return (
    <dialog ref={ref} className="winner-dialog" aria-labelledby="winner-name" onClose={onClose}>
      <div className="winner-rain" aria-hidden="true">
        {CONFETTI.map((style, i) => <i key={i} style={style} />)}
      </div>
      <div className="winner-content">
        <span className="winner-trophy">
          <Trophy size={52} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="winner-line text-xl text-white/80">
          {winners.length > 1 ? "It's a tie! Winners" : "Winner"}
        </p>
        <h2 id="winner-name" className="winner-name display">
          {winners.map((w, i) => <span key={i} className="block">{w.name}</span>)}
        </h2>
        <p className="winner-line text-white/80 tabular-nums">
          {wins} {wins === 1 ? "win" : "wins"}, {losses} {losses === 1 ? "loss" : "losses"},{" "}
          {diff > 0 ? `+${diff}` : diff < 0 ? `−${-diff}` : 0} points
          {played < total && <span className="block mt-1">Ended after {played} of {total} matches</span>}
        </p>
        <button type="button" onClick={() => ref.current.close()} className="btn btn-primary text-ink mt-4">
          Back to standings
        </button>
      </div>
    </dialog>
  );
}
