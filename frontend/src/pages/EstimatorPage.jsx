import { useEffect, useMemo, useState } from 'react';
import { fetchConfig, submitLead } from '../api/client';
import QuestionField from '../components/QuestionField';

const CONTACT_FIELDS = [
  { key: 'name', label: 'Full name', type: 'text', required: true },
  { key: 'phone', label: 'Phone number', type: 'tel', required: true },
  { key: 'email', label: 'Email address', type: 'email', required: true },
];

function validateQuestion(question, value) {
  if (question.required && (value === undefined || value === null || value === '')) {
    return `${question.label} is required.`;
  }

  if (question.type === 'number' && value !== '' && value !== undefined) {
    const num = Number(value);
    if (Number.isNaN(num)) {
      return `${question.label} must be a number.`;
    }
    if (question.min !== undefined && num < question.min) {
      return `${question.label} must be at least ${question.min}${question.unit ? ` ${question.unit}` : ''}.`;
    }
    if (question.max !== undefined && num > question.max) {
      return `${question.label} must be at most ${question.max}${question.unit ? ` ${question.unit}` : ''}.`;
    }
  }

  if (question.type === 'select' && question.required && value) {
    const valid = question.options?.some((o) => o.value === value);
    if (!valid) {
      return `Please select a valid option for ${question.label}.`;
    }
  }

  return null;
}

function validateContact(field, value) {
  if (field.required && !value?.trim()) {
    return `${field.label} is required.`;
  }
  if (field.key === 'email' && value) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'Please enter a valid email address.';
    }
  }
  if (field.key === 'phone' && value) {
    const digits = value.replace(/\D/g, '');
    if (digits.length < 10) {
      return 'Please enter a valid phone number (at least 10 digits).';
    }
  }
  return null;
}

function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function EstimatorPage() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({ name: '', phone: '', email: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchConfig()
      .then(setConfig)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const questions = useMemo(() => config?.questions ?? [], [config]);
  const totalSteps = questions.length + 1;
  const isContactStep = step === questions.length;
  const currentQuestion = !isContactStep ? questions[step] : null;

  function handleAnswerChange(key, value) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: null }));
  }

  function handleContactChange(key, value) {
    setContact((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: null }));
  }

  function validateCurrentStep() {
    const errors = {};

    if (isContactStep) {
      for (const field of CONTACT_FIELDS) {
        const err = validateContact(field, contact[field.key]);
        if (err) errors[field.key] = err;
      }
    } else if (currentQuestion) {
      const err = validateQuestion(currentQuestion, answers[currentQuestion.key]);
      if (err) errors[currentQuestion.key] = err;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function goNext() {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(s + 1, totalSteps - 1));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setSubmitting(true);
    setError(null);

    const payload = {
      ...contact,
      answers: Object.fromEntries(
        Object.entries(answers).map(([k, v]) => [
          k,
          questions.find((q) => q.key === k && q.type === 'number') ? Number(v) : v,
        ])
      ),
    };

    try {
      const data = await submitLead(payload);
      setResult(data);
    } catch (err) {
      if (err.details?.length) {
        const detailErrors = {};
        err.details.forEach((msg, i) => {
          detailErrors[`detail-${i}`] = msg;
        });
        setFieldErrors(detailErrors);
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card loading-state">Loading your estimator…</div>
      </div>
    );
  }

  if (error && !config) {
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-error">{error}</div>
          <button type="button" className="btn btn-secondary" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!config?.questions?.length) {
    return (
      <div className="container">
        <div className="card empty-state">
          The estimator is not available right now. Please check back soon or call us directly.
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="container">
        <div className="card estimate-result">
          <h2>Your estimated roof replacement range</h2>
          <p className="range">
            {formatCurrency(result.estimateLow, config.currency)} –{' '}
            {formatCurrency(result.estimateHigh, config.currency)}
          </p>
          <p className="note">
            This is a ballpark estimate based on your answers. A Northline specialist will follow up to
            confirm details and provide a formal quote.
          </p>
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setResult(null);
                setStep(0);
                setAnswers({});
                setContact({ name: '', phone: '', email: '' });
                setFieldErrors({});
              }}
            >
              Start a new estimate
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <div className="progress-bar" aria-label={`Step ${step + 1} of ${totalSteps}`}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`progress-step${i === step ? ' active' : ''}${i < step ? ' done' : ''}`}
            />
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={isContactStep ? handleSubmit : (e) => e.preventDefault()}>
          {!isContactStep && currentQuestion && (
            <>
              <h2>{currentQuestion.label}</h2>
              <p className="subtitle">
                Step {step + 1} of {totalSteps}
              </p>
              <QuestionField
                question={currentQuestion}
                value={answers[currentQuestion.key]}
                onChange={handleAnswerChange}
                error={fieldErrors[currentQuestion.key]}
              />
            </>
          )}

          {isContactStep && (
            <>
              <h2>How can we reach you?</h2>
              <p className="subtitle">We&apos;ll send your estimate and follow up with next steps.</p>
              {CONTACT_FIELDS.map((field) => (
                <div key={field.key} className={`field${fieldErrors[field.key] ? ' has-error' : ''}`}>
                  <label htmlFor={field.key}>
                    {field.label} *
                  </label>
                  <input
                    id={field.key}
                    type={field.type}
                    value={contact[field.key]}
                    onChange={(e) => handleContactChange(field.key, e.target.value)}
                    autoComplete={
                      field.key === 'email' ? 'email' : field.key === 'phone' ? 'tel' : 'name'
                    }
                  />
                  {fieldErrors[field.key] && (
                    <div className="field-error" role="alert">
                      {fieldErrors[field.key]}
                    </div>
                  )}
                </div>
              ))}
            </>
          )}

          <div className="btn-row">
            {step > 0 && (
              <button type="button" className="btn btn-secondary" onClick={goBack}>
                Back
              </button>
            )}
            {!isContactStep ? (
              <button type="button" className="btn btn-primary" onClick={goNext}>
                Continue
              </button>
            ) : (
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Calculating…' : 'Get my estimate'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
