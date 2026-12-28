export default function MatchCard({ match, onScore, emptyLabel = "TBD" }) {
  const editable = !!(match.p1 && match.p2);

  const row = (name, score, which) => {
    const won = editable && !!match.winner && match.winner === name;
    const lost = editable && !!match.winner && !won;
    return (
      <div className={`match-row ${won ? "is-won" : ""} ${lost ? "is-lost" : ""}`}>
        <span key={name ?? "empty"} className={`match-name ${name ? "" : "is-empty"}`} title={name ?? undefined}>
          {name || emptyLabel}
        </span>
        {editable && (
          <input
            value={score}
            onChange={(e) => onScore(which, e.target.value.replace(/[^0-9]/g, ""))}
            inputMode="numeric"
            autoComplete="off"
            placeholder="–"
            aria-label={`Score for ${name}`}
            className="match-score"
          />
        )}
      </div>
    );
  };

  return (
    <div className="match-card">
      {row(match.p1, match.score1, 1)}
      {row(match.p2, match.score2, 2)}
    </div>
  );
}
