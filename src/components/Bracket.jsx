import { useRef } from "react";
import { Trophy } from "lucide-react";
import MatchCard from "./MatchCard.jsx";
import { roundLabel } from "../tournament.js";

export default function Bracket({ rounds, setScore, champion }) {
  const firstMatches = useRef([]);

  const jumpTo = (rIdx) =>
    firstMatches.current[rIdx]?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      inline: "center",
      block: "center",
    });

  return (
    <div className="fade-in">
      {rounds.length > 1 && (
        <nav className="round-nav" aria-label="Jump to round">
          {rounds.map((_, rIdx) => (
            <button key={rIdx} type="button" onClick={() => jumpTo(rIdx)} className="round-pill">
              {roundLabel(rIdx, rounds.length)}
            </button>
          ))}
        </nav>
      )}

      <div className="bracket" tabIndex={0} role="region" aria-label="Bracket">
        {rounds.map((round, rIdx) => {
          const isFinal = rIdx === rounds.length - 1;
          return (
            <section key={rIdx} className="bracket-round" style={{ "--round": rIdx }}>
              <h2 className="section-title">{roundLabel(rIdx, rounds.length)}</h2>
              <div className="flex-1 flex flex-col">
                {round.map((match, mIdx) => (
                  <div
                    key={match.id}
                    className={[
                      "slot",
                      rIdx > 0 && "has-in",
                      !isFinal && (mIdx % 2 === 0 ? "has-out-down" : "has-out-up"),
                      match.winner && "is-decided",
                      (match.p1 || match.p2) && "is-reached",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <div
                      className="w-full"
                      ref={mIdx === 0 ? (el) => { firstMatches.current[rIdx] = el; } : undefined}
                    >
                      <MatchCard
                        match={match}
                        onScore={(which, val) => setScore(rIdx, match.id, which, val)}
                        emptyLabel={rIdx === 0 ? "Bye" : "TBD"}
                      />
                    </div>
                    {isFinal && <Champion name={champion} />}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

const CONFETTI = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2;
  const reach = 80 + ((i * 37) % 60);
  return {
    "--dx": `${Math.round(Math.cos(angle) * reach)}px`,
    "--dy": `${Math.round(Math.sin(angle) * reach * 0.7)}px`,
    "--spin": `${(i * 83) % 360}deg`,
    background: ["#FF6B4A", "#DCF250", "#2F5FC4"][i % 3],
  };
});

function Champion({ name }) {
  return (
    <div className="champion" aria-live="polite">
      {name ? (
        <div key={name} className="champion-card">
          <span className="confetti" aria-hidden="true">
            {CONFETTI.map((style, i) => <i key={i} style={style} />)}
          </span>
          <Trophy size={26} className="champion-trophy shrink-0" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-sm text-white/75">Champion</span>
            <span className="block display text-xl leading-tight break-words">{name}</span>
          </span>
        </div>
      ) : (
        <div className="champion-empty">
          <Trophy size={18} aria-hidden="true" /> Winner takes the title
        </div>
      )}
    </div>
  );
}
