interface YearFilterProps {
  readonly years: readonly number[];
  /** The selected year, or `undefined` for the rolling last year. */
  readonly year: number | undefined;
  readonly onChange: (year: number | undefined) => void;
}

function YearFilter({ years, year, onChange }: YearFilterProps) {
  return (
    <div className="segmented" role="group" aria-label="Year">
      <button type="button" aria-pressed={year === undefined} onClick={() => onChange(undefined)}>
        Last year
      </button>
      {years.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === year}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export default YearFilter;
