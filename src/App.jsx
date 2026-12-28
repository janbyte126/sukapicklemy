import { useState } from "react";
import { Pencil } from "lucide-react";
import Setup from "./components/Setup.jsx";
import Bracket from "./components/Bracket.jsx";
import League from "./components/League.jsx";
import {
  buildBracket,
  buildLeague,
  buildLeagueRound,
  buildMixerLeague,
  buildOneMixerRound,
  nextPowerOf2,
  partnerHistoryFrom,
  propagateByes,
  shuffleArray,
} from "./tournament.js";

export default function App() {
  const [tournamentName, setTournamentName] = useState("Suka Pickle");
  const [mode, setMode] = useState("singles"); // "singles" | "doubles"
  const [randomPartners, setRandomPartners] = useState(false);
  const [mixerRoundCount, setMixerRoundCount] = useState(4);
  const [playerInput, setPlayerInput] = useState("");
  const [partnerInput, setPartnerInput] = useState("");
  const [players, setPlayers] = useState([]);
  const [rounds, setRounds] = useState(null);
  const [format, setFormat] = useState("bracket"); // "bracket" | "league"
  const [leagueRounds, setLeagueRounds] = useState(null);
  const [sittingRounds, setSittingRounds] = useState(null);

  const isMixer = mode === "doubles" && format === "league" && randomPartners;
  const usesIndividualEntry = mode === "singles" || isMixer;
  const canGenerate = players.length >= 2;
  const isLive = format === "bracket" ? !!rounds : !!leagueRounds;
  const entrantLabel = mode === "doubles" && !isMixer ? "Teams" : "Players";

  const addPlayer = () => {
    const name = playerInput.trim();
    if (!name) return;
    if (usesIndividualEntry) {
      setPlayers((p) => [...p, name]);
    } else {
      const partner = partnerInput.trim();
      if (!partner) return;
      setPlayers((p) => [...p, `${name} / ${partner}`]);
      setPartnerInput("");
    }
    setPlayerInput("");
  };

  const removePlayer = (idx) => {
    setPlayers((p) => p.filter((_, i) => i !== idx));
  };

  const changeMode = (m) => {
    setMode(m);
    setRandomPartners(false);
    setPlayers([]);
    setPlayerInput("");
    setPartnerInput("");
  };

  const changeFormat = (f) => {
    setFormat(f);
    if (f !== "league") setRandomPartners(false);
    setPlayers([]);
    setPlayerInput("");
    setPartnerInput("");
  };

  const toggleRandomPartners = () => {
    setRandomPartners((v) => !v);
    setPlayers([]);
    setPlayerInput("");
    setPartnerInput("");
  };

  const shuffle = () => setPlayers((p) => shuffleArray(p));

  const generate = () => {
    if (format === "bracket") {
      setRounds(buildBracket(players));
    } else if (isMixer) {
      const { rounds: r, sitting } = buildMixerLeague(players, mixerRoundCount);
      setLeagueRounds(r);
      setSittingRounds(sitting);
    } else {
      setLeagueRounds(buildLeague(players));
      setSittingRounds(null);
    }
    window.scrollTo(0, 0);
  };

  const reset = () => {
    setRounds(null);
    setLeagueRounds(null);
    setSittingRounds(null);
    window.scrollTo(0, 0);
  };

  const addRound = () => {
    if (!leagueRounds) return;
    const nextIdx = leagueRounds.length;
    if (isMixer) {
      const history = partnerHistoryFrom(leagueRounds);
      const { matches, sitting } = buildOneMixerRound(players, history, nextIdx);
      setLeagueRounds((prev) => [...prev, matches]);
      setSittingRounds((prev) => [...(prev || []), sitting]);
    } else {
      const round = buildLeagueRound(players, nextIdx);
      if (!round.length) return;
      setLeagueRounds((prev) => [...prev, round]);
    }
  };

  const setLeagueScore = (roundIdx, matchId, which, value) => {
    setLeagueRounds((prev) => {
      const next = prev.map((round) => round.map((m) => ({ ...m })));
      const match = next[roundIdx].find((m) => m.id === matchId);
      if (!match) return prev;
      if (which === 1) match.score1 = value;
      else match.score2 = value;

      const s1 = parseInt(match.score1, 10);
      const s2 = parseInt(match.score2, 10);
      match.winner =
        !isNaN(s1) && !isNaN(s2) && s1 !== s2 ? (s1 > s2 ? match.p1 : match.p2) : null;
      return next;
    });
  };

  const setScore = (roundIdx, matchId, which, value) => {
    setRounds((prev) => {
      const next = prev.map((round) => round.map((m) => ({ ...m })));
      const round = next[roundIdx];
      const match = round.find((m) => m.id === matchId);
      if (!match) return prev;
      if (which === 1) match.score1 = value;
      else match.score2 = value;

      const s1 = parseInt(match.score1, 10);
      const s2 = parseInt(match.score2, 10);
      let winner = null;
      if (match.p1 && match.p2 && !isNaN(s1) && !isNaN(s2) && s1 !== s2) {
        winner = s1 > s2 ? match.p1 : match.p2;
      }
      match.winner = winner;

      // clear downstream if winner changed
      for (let r = roundIdx + 1; r < next.length; r++) {
        next[r].forEach((m) => {
          m.p1 = null;
          m.p2 = null;
          m.score1 = "";
          m.score2 = "";
          m.winner = null;
        });
      }
      return propagateByes(next);
    });
  };

  const champion = rounds ? rounds[rounds.length - 1][0]?.winner : null;

  // Matches with two real entrants; byes never need a score.
  const allMatches = (format === "bracket" ? rounds : leagueRounds)?.flat() ?? [];
  const byes = format === "bracket" ? nextPowerOf2(players.length) - players.length : 0;
  const totalMatches = allMatches.length - byes;
  const playedMatches = allMatches.filter((m) => m.p1 && m.p2 && m.winner).length;

  return (
    <div className="min-h-screen">
      <header className="bg-surface border-b border-line">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-4 md:py-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-3 flex-1 basis-64 min-w-0">
            <BallMark />
            <input
              value={tournamentName}
              onChange={(e) => setTournamentName(e.target.value)}
              className="title-input"
              aria-label="Tournament name"
              placeholder="Tournament name"
            />
          </div>
          {isLive && (
            <div className="fade-in flex items-center justify-between gap-5 w-full sm:w-auto">
              <div className="flex-1 sm:w-44">
                <div className="text-sm text-muted mb-1.5 tabular-nums">
                  <strong className="text-ink font-semibold">{playedMatches}</strong> of{" "}
                  {totalMatches} matches played
                </div>
                <div className="h-1.5 rounded-full bg-line overflow-hidden">
                  <div
                    className="progress-fill"
                    style={{
                      transform: `scaleX(${totalMatches > 0 ? playedMatches / totalMatches : 0})`,
                    }}
                  />
                </div>
              </div>
              <button onClick={reset} className="btn btn-quiet">
                <Pencil size={16} aria-hidden="true" /> Edit players
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 md:px-8 py-6 md:py-10">
        {!isLive ? (
          <Setup
            mode={mode}
            changeMode={changeMode}
            format={format}
            changeFormat={changeFormat}
            isMixer={isMixer}
            toggleRandomPartners={toggleRandomPartners}
            mixerRoundCount={mixerRoundCount}
            setMixerRoundCount={setMixerRoundCount}
            usesIndividualEntry={usesIndividualEntry}
            entrantLabel={entrantLabel}
            players={players}
            playerInput={playerInput}
            setPlayerInput={setPlayerInput}
            partnerInput={partnerInput}
            setPartnerInput={setPartnerInput}
            addPlayer={addPlayer}
            removePlayer={removePlayer}
            shuffle={shuffle}
            generate={generate}
            canGenerate={canGenerate}
          />
        ) : format === "bracket" ? (
          <Bracket rounds={rounds} setScore={setScore} champion={champion} />
        ) : (
          <League
            rounds={leagueRounds}
            players={players}
            setScore={setLeagueScore}
            entrantLabel={entrantLabel}
            isMixer={isMixer}
            onAddRound={mode === "doubles" ? addRound : null}
            sittingRounds={sittingRounds}
          />
        )}
      </main>
    </div>
  );
}

function BallMark() {
  return (
    <svg viewBox="0 0 40 40" className="ball-mark" aria-hidden="true">
      <circle cx="20" cy="20" r="19" className="fill-ball" />
      <g className="fill-ink">
        <circle cx="20" cy="20" r="2.8" />
        <circle cx="20" cy="9" r="2.4" />
        <circle cx="20" cy="31" r="2.4" />
        <circle cx="10.5" cy="14.5" r="2.4" />
        <circle cx="29.5" cy="14.5" r="2.4" />
        <circle cx="10.5" cy="25.5" r="2.4" />
        <circle cx="29.5" cy="25.5" r="2.4" />
      </g>
    </svg>
  );
}
