export default function QuestionField({ question, value, onChange, error }) {
  const id = `q-${question.key}`;

  if (question.type === 'number') {
    const rangeHint =
      question.min !== undefined && question.max !== undefined
        ? `Enter a value between ${question.min} and ${question.max}${question.unit ? ` ${question.unit}` : ''}.`
        : null;

    return (
      <div className={`field${error ? ' has-error' : ''}`}>
        <label htmlFor={id}>
          {question.label}
          {question.required ? ' *' : ''}
        </label>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={question.min}
          max={question.max}
          value={value ?? ''}
          onChange={(e) => onChange(question.key, e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : rangeHint ? `${id}-hint` : undefined}
        />
        {question.unit && !error && (
          <span className="hint" id={`${id}-hint`}>
            Measured in {question.unit}. {rangeHint}
          </span>
        )}
        {error && (
          <div className="field-error" id={`${id}-error`} role="alert">
            {error}
          </div>
        )}
      </div>
    );
  }

  if (question.type === 'select') {
    return (
      <div className={`field${error ? ' has-error' : ''}`}>
        <label htmlFor={id}>
          {question.label}
          {question.required ? ' *' : ''}
        </label>
        <select
          id={id}
          value={value ?? ''}
          onChange={(e) => onChange(question.key, e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        >
          <option value="">Select an option…</option>
          {(question.options || []).map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <div className="field-error" id={`${id}-error`} role="alert">
            {error}
          </div>
        )}
      </div>
    );
  }

  return null;
}
