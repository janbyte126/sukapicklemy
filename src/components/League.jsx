import { useMemo, useState } from "react";
import { Flag, Plus } from "lucide-react";
import MatchCard from "./MatchCard.jsx";
import Segmented from "./Segmented.jsx";
import WinnerDialog from "./WinnerDialog.jsx";
import useFlip, { flipKeys } from "../useFlip.js";
import { computeStandings } from "../tournament.js";

const TABS = [
  { key: "matches", label: "Matches" },
  { key: "standings", label: "Standings" },
];

export default function League({ rounds, players, setScore, entrantLabel, isMixer, sittingRounds, onAddRound }) {
  const [tab, setTab] = useState("matches"); // small screens only
  const standings = useMemo(
    () => computeStandings(players, rounds, isMixer),
    [players, rounds, isMixer]
  );
  const [ended, setEnded] = useState(false);
  const matches = rounds.flat();
  const played = matches.filter((m) => m.winner).length;
  const top = standings[0];
  const winners = standings.filter(
    (row) => row.wins === top.wins && row.pf - row.pa === top.pf - top.pa && row.pf === top.pf
  );
  const bodyRef = useFlip();
  const keys = flipKeys(standings.map((row) => row.name));

  return (
    <div className="fade-in">
      <div className="lg:hidden mb-6">
        <Segmented label="View" options={TABS} value={tab} onChange={setTab} />
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12 items-start">
        <div className={`${tab === "matches" ? "" : "hidden"} lg:block space-y-8`}>
          {rounds.map((round, rIdx) => (
            <section key={rIdx} className="rise" style={{ "--i": Math.min(rIdx, 6) }}>
              <h2 className="section-title">Round {rIdx + 1}</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {round.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    onScore={(which, val) => setScore(rIdx, match.id, which, val)}
                  />
                ))}
              </div>
              {isMixer && sittingRounds?.[rIdx]?.length > 0 && (
                <p className="text-sm text-muted mt-3">
                  Sitting out: {sittingRounds[rIdx].join(", ")}
                </p>
              )}
            </section>
          ))}
          {onAddRound && (
            <button onClick={onAddRound} className="btn btn-quiet w-full sm:w-auto">
              <Plus size={16} aria-hidden="true" /> Add round
            </button>
          )}
        </div>

        <section className={`${tab === "standings" ? "" : "hidden"} lg:block lg:sticky lg:top-6`}>
          <h2 className="section-title">Standings</h2>
          <div className="rounded-2xl border border-line bg-surface overflow-hidden">
            <table className="standings">
              <thead>
                <tr>
                  <th className="text-left" colSpan={2}>
                    {entrantLabel === "Teams" ? "Team" : "Player"}
                  </th>
                  <th><abbr title="Wins">W</abbr></th>
                  <th><abbr title="Losses">L</abbr></th>
                  <th><abbr title="Point difference">Diff</abbr></th>
                </tr>
              </thead>
              <tbody ref={bodyRef}>
                {standings.map((row, idx) => {
                  const diff = row.pf - row.pa;
                  return (
                    <tr key={keys[idx]} data-flip={keys[idx]}>
                      <td className="w-12">
                        <span className={`rank ${idx === 0 && row.played > 0 ? "is-leader" : ""}`}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="text-left font-medium break-words">{row.name}</td>
                      <td className="font-semibold">{row.wins}</td>
                      <td className="text-muted">{row.losses}</td>
                      <td className="text-muted">{diff > 0 ? `+${diff}` : diff < 0 ? `−${-diff}` : 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={() => setEnded(true)}
            disabled={played === 0}
            className="btn btn-primary w-full mt-4"
          >
            <Flag size={18} aria-hidden="true" /> End Game
          </button>
          {played === 0 && (
            <p className="text-sm text-muted text-center mt-2">Enter a score first to get a winner.</p>
          )}
        </section>
      </div>

      {ended && (
        <WinnerDialog
          winners={winners}
          played={played}
          total={matches.length}
          onClose={() => setEnded(false)}
        />
      )}
    </div>
  );
}
