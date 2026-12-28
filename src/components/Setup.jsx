import { useRef } from "react";
import { ArrowRight, Minus, Plus, Shuffle, X } from "lucide-react";
import Court from "./Court.jsx";
import Segmented from "./Segmented.jsx";
import useFlip, { flipKeys } from "../useFlip.js";
import { nextPowerOf2 } from "../tournament.js";

const PLAY_TYPES = [
  { key: "singles", label: "Singles", sub: "1 vs 1" },
  { key: "doubles", label: "Doubles", sub: "2 vs 2" },
];
const FORMATS = [
  { key: "bracket", label: "Bracket", sub: "Single elimination" },
  { key: "league", label: "League", sub: "Round robin" },
];

function planFor({ count, format, isMixer, mixerRoundCount }) {
  if (count < 2) return { rounds: 0, matches: 0 };
  if (format === "bracket") {
    return { rounds: Math.log2(nextPowerOf2(count)), matches: count - 1 };
  }
  if (isMixer) {
    return { rounds: mixerRoundCount, matches: mixerRoundCount * Math.floor(count / 4) };
  }
  return { rounds: count % 2 === 0 ? count - 1 : count, matches: (count * (count - 1)) / 2 };
}

export default function Setup(props) {
  const {
    mode, changeMode, format, changeFormat, isMixer, toggleRandomPartners,
    mixerRoundCount, setMixerRoundCount, usesIndividualEntry, entrantLabel,
    players, playerInput, setPlayerInput, partnerInput, setPartnerInput,
    addPlayer, removePlayer, shuffle, generate, canGenerate,
  } = props;

  const firstInput = useRef(null);
  const secondInput = useRef(null);
  const listRef = useFlip();
  const keys = flipKeys(players);

  const entrant = usesIndividualEntry ? "player" : "team";
  const count = players.length;
  const plan = planFor({ count, format, isMixer, mixerRoundCount });
  const byes = format === "bracket" && count > 1 ? nextPowerOf2(count) - count : 0;

  const submit = (e) => {
    e.preventDefault();
    if (!usesIndividualEntry && playerInput.trim() && !partnerInput.trim()) {
      secondInput.current?.focus();
      return;
    }
    addPlayer();
    firstInput.current?.focus();
  };

  let note = null;
  if (count < 2) {
    note = `Add ${count === 1 ? "one more" : "at least two"} ${entrant}${count === 1 ? "" : "s"} to start.`;
  } else if (isMixer && count < 4) {
    note = "A doubles match needs at least 4 players.";
  } else if (isMixer && count % 4 !== 0) {
    note = `${count} players don't divide evenly into courts of 4, so some will sit out each round.`;
  } else if (format === "league" && count % 2 === 1 && !isMixer) {
    note = `With an odd number of ${entrant}s, everyone gets one bye round.`;
  } else if (byes > 0) {
    note = `The top ${byes === 1 ? "seed gets" : `${byes} seeds get`} a first-round bye.`;
  }

  return (
    <div className="setup fade-in">
      <div className="min-w-0 space-y-8 md:space-y-10">
        <section>
          <h2 className="section-title">Play type</h2>
          <Segmented label="Play type" options={PLAY_TYPES} value={mode} onChange={changeMode} />
        </section>

        <section>
          <h2 className="section-title">Format</h2>
          <Segmented label="Format" options={FORMATS} value={format} onChange={changeFormat} />

          {mode === "doubles" && format === "league" && (
            <div className="reveal mt-3 rounded-2xl border border-line bg-surface">
              <button
                type="button"
                role="switch"
                aria-checked={isMixer}
                onClick={toggleRandomPartners}
                className="flex items-center gap-4 w-full text-left p-4 rounded-2xl"
              >
                <span className="flex-1">
                  <span className="block font-semibold">Random partners</span>
                  <span className="block text-sm text-muted">
                    Enter players one by one and get a new partner every round.
                  </span>
                </span>
                <span className="switch" aria-hidden="true" />
              </button>
              {isMixer && (
                <div className="reveal flex items-center justify-between px-4 py-3 border-t border-line">
                  <span className="font-semibold" id="rounds-label">Rounds</span>
                  <div className="flex items-center gap-1" role="group" aria-labelledby="rounds-label">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Fewer rounds"
                      disabled={mixerRoundCount <= 1}
                      onClick={() => setMixerRoundCount((n) => Math.max(1, n - 1))}
                    >
                      <Minus size={18} />
                    </button>
                    <output className="w-8 text-center font-semibold tabular-nums">
                      {mixerRoundCount}
                    </output>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="More rounds"
                      disabled={mixerRoundCount >= 20}
                      onClick={() => setMixerRoundCount((n) => Math.min(20, n + 1))}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between min-h-11 mb-2">
            <h2 className="section-title !mb-0">{entrantLabel}</h2>
            {!isMixer && count > 1 && (
              <button type="button" onClick={shuffle} className="btn btn-text shuffle-btn fade-in">
                <Shuffle size={16} aria-hidden="true" /> Shuffle seeds
              </button>
            )}
          </div>

          <form onSubmit={submit} className="flex items-end gap-2 mb-3">
            <div className="flex flex-col sm:flex-row gap-2 flex-1 min-w-0">
              <input
                ref={firstInput}
                value={playerInput}
                onChange={(e) => setPlayerInput(e.target.value)}
                placeholder={usesIndividualEntry ? "Player name" : "Player 1 name"}
                aria-label={usesIndividualEntry ? "Player name" : "Player 1 name"}
                autoComplete="off"
                className="field"
              />
              {!usesIndividualEntry && (
                <input
                  ref={secondInput}
                  value={partnerInput}
                  onChange={(e) => setPartnerInput(e.target.value)}
                  placeholder="Player 2 name"
                  aria-label="Player 2 name"
                  autoComplete="off"
                  className="field"
                />
              )}
            </div>
            <button type="submit" className="btn btn-dark" aria-label={`Add ${entrant}`}>
              <Plus size={18} aria-hidden="true" /> Add
            </button>
          </form>

          {count === 0 ? (
            <p className="rounded-2xl border border-dashed border-line-strong px-4 py-8 text-center text-muted">
              No {entrant}s yet. Type a name above and press Enter.
            </p>
          ) : (
            <ol ref={listRef} className="relative rounded-2xl border border-line bg-surface overflow-hidden">
              {players.map((p, idx) => (
                <li key={keys[idx]} data-flip={keys[idx]} className="roster-row">
                  <span className="w-6 text-right text-muted tabular-nums shrink-0">{idx + 1}</span>
                  <span className="flex-1 min-w-0 truncate font-medium">{p}</span>
                  <button
                    type="button"
                    onClick={() => removePlayer(idx)}
                    aria-label={`Remove ${p}`}
                    className="icon-btn text-muted"
                  >
                    <X size={18} />
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <aside className="setup-aside">
        <div className="setup-court">
          <Court doubles={mode === "doubles"} />
        </div>
        <div className="setup-summary">
          <dl className="grid grid-cols-3 text-center">
            <Stat label={entrantLabel} value={count} />
            <Stat label="Rounds" value={plan.rounds} />
            <Stat label="Matches" value={plan.matches} />
          </dl>
          <p className="text-sm text-muted text-center mt-4 min-h-5" aria-live="polite">{note}</p>
          <div className="setup-cta">
            <button onClick={generate} disabled={!canGenerate} className="btn btn-primary w-full">
              {format === "bracket" ? "Create bracket" : "Create schedule"}
              <ArrowRight size={18} aria-hidden="true" className="cta-arrow" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-sm text-muted">{label}</dt>
      <dd key={value} className="pop display text-3xl tabular-nums">{value}</dd>
    </div>
  );
}
