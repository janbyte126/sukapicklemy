export default function Segmented({ label, options, value, onChange }) {
  const index = options.findIndex((o) => o.key === value);
  return (
    <div className="segmented" role="group" aria-label={label}>
      <span
        className="segmented-thumb"
        style={{
          width: `calc((100% - 8px) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
        aria-hidden="true"
      />
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          onClick={() => opt.key !== value && onChange(opt.key)}
          aria-pressed={opt.key === value}
          className="segmented-option"
        >
          <span className="block font-semibold">{opt.label}</span>
          {opt.sub && <span className="block text-sm opacity-75">{opt.sub}</span>}
        </button>
      ))}
    </div>
  );
}
