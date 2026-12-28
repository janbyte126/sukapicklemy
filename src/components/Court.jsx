// Top-down court at 10 units per foot (44 x 20 ft, 7 ft kitchen each side).
// The players on it follow the selected play type.
export default function Court({ doubles }) {
  const mode = doubles ? "doubles" : "singles";
  return (
    <svg viewBox="0 0 560 280" className={`court court-${mode}`} aria-hidden="true">
      <rect width="560" height="280" className="fill-ink" />
      <g transform="translate(60 40)">
        <rect width="440" height="200" className="fill-court" />
        <rect x="150" width="140" height="200" className="fill-coral" />
        <g fill="none" stroke="#fff" strokeWidth="3">
          <rect width="440" height="200" />
          <path d="M150 0V200M290 0V200M0 100H150M290 100H440" />
        </g>
        <path d="M220 -12V212" stroke="#fff" strokeWidth="5" strokeLinecap="round" />

        <g className="fill-white">
          <circle r="13" className="court-player" style={{ "--y": doubles ? "50px" : "100px", "--x": "8px" }} />
          <circle r="13" className="court-player" style={{ "--y": doubles ? "50px" : "100px", "--x": "432px" }} />
          <circle r="13" className="court-player" style={{ "--y": doubles ? "150px" : "100px", "--x": "8px" }} />
          <circle r="13" className="court-player" style={{ "--y": doubles ? "150px" : "100px", "--x": "432px" }} />
        </g>

        <g key={mode} className="rally">
          <circle r="9" cx="5" cy="7" fill="#16233F" opacity="0.3" />
          <circle r="9" className="rally-ball fill-ball" />
        </g>
      </g>
    </svg>
  );
}
