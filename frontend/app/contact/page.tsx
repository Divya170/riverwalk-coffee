'use client';

import { FormEvent, useState } from 'react';
import { useSite } from '@/components/SiteProvider';
import { ApiError, endpoints } from '@/lib/api';
import { color, container, eyebrow, font, pagePad } from '@/lib/tokens';

interface FormState {
  name: string;
  email: string;
  message: string;
}

const EMPTY: FormState = { name: '', email: '', message: '' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Client-side mirror of the server's rules, so obvious mistakes are caught
 * before a round trip. The server remains the source of truth and its
 * field errors overwrite these on response.
 */
function validate(form: FormState) {
  const errors: Record<string, string> = {};
  if (!form.name.trim()) errors.name = 'Please tell us your name.';
  if (!form.email.trim()) errors.email = 'Please add an email so we can reply.';
  else if (!EMAIL_PATTERN.test(form.email.trim()))
    errors.email = 'That email address looks incomplete.';
  if (form.message.trim().length < 8)
    errors.message = 'A little more detail helps us reply well.';
  return errors;
}

export default function ContactPage() {
  const { settings } = useSite();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const update = (field: keyof FormState) => (value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    // Clear the field's error as soon as the person starts correcting it.
    setErrors((e) => ({ ...e, [field]: '' }));
    setSubmitError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const localErrors = validate(form);
    if (Object.keys(localErrors).length) {
      setErrors(localErrors);
      const firstId = localErrors.name
        ? 'rw-name'
        : localErrors.email
          ? 'rw-email'
          : 'rw-msg';
      document.getElementById(firstId)?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      await endpoints.sendMessage({ ...form, sourcePage: 'contact' });
      setSent(true);
      setErrors({});
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length) {
        setErrors(err.fieldErrors);
      } else {
        setSubmitError(
          err instanceof ApiError
            ? err.message
            : 'We could not send your message. Please try again.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setSent(false);
    setForm(EMPTY);
    setErrors({});
    setSubmitError(null);
  };

  return (
    <section
      style={{ padding: `clamp(120px,13vw,180px) ${pagePad} clamp(64px,8vw,120px)` }}
    >
      <div
        style={{
          maxWidth: 1120,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))',
          gap: 'clamp(30px,4vw,72px)',
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <span style={eyebrow}>Contact</span>
          <h1
            style={{
              margin: 0,
              fontFamily: font.display,
              fontWeight: 300,
              fontSize: 'clamp(38px,5vw,74px)',
              lineHeight: 0.98,
              letterSpacing: '-0.035em',
            }}
          >
            Say <em style={{ fontWeight: 200 }}>hello</em>
          </h1>
          <p
            style={{
              margin: 0,
              maxWidth: '38ch',
              fontSize: 16,
              lineHeight: 1.7,
              color: color.inkSoft,
              textWrap: 'pretty',
            }}
          >
            Questions about the coffee, wholesale, or visiting — send a note and the Riverwalk
            team will reply.
          </p>
          <p
            style={{
              margin: 0,
              fontFamily: font.mono,
              fontSize: '11.5px',
              lineHeight: 1.8,
              color: color.muted,
            }}
          >
            {settings.phone}
            <br />
            {settings.email}
            <br />
            {settings.city}
          </p>
        </div>

        {sent ? (
          <div
            role="status"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              padding: 'clamp(26px,3vw,40px)',
              border: `1px solid ${color.accent}`,
              background: 'rgba(94,110,82,0.08)',
              animation: 'rwFade 340ms ease both',
            }}
          >
            <span
              style={{
                fontFamily: font.mono,
                fontSize: '10.5px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: color.seasonal,
              }}
            >
              Message sent
            </span>
            <h2
              style={{
                margin: 0,
                fontFamily: font.display,
                fontWeight: 300,
                fontSize: 'clamp(26px,2.6vw,36px)',
                lineHeight: 1.1,
              }}
            >
              Thank you — we&rsquo;ll be in touch.
            </h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: color.inkSoft }}>
              Your message is saved and the Riverwalk team can see it. We&rsquo;ll reply to
              the email address you gave us.
            </p>
            <button
              type="button"
              onClick={reset}
              style={{
                alignSelf: 'flex-start',
                minHeight: 48,
                padding: '14px 22px',
                background: 'none',
                border: '1px solid rgba(36,24,19,0.28)',
                borderRadius: 2,
                cursor: 'pointer',
                fontSize: '12.5px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Send another
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: 22 }}
          >
            <Field
              id="rw-name"
              label="Name"
              value={form.name}
              onChange={update('name')}
              error={errors.name}
              autoComplete="name"
              disabled={submitting}
            />
            <Field
              id="rw-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={update('email')}
              error={errors.email}
              autoComplete="email"
              disabled={submitting}
            />
            <Field
              id="rw-msg"
              label="Message"
              value={form.message}
              onChange={update('message')}
              error={errors.message}
              multiline
              disabled={submitting}
            />

            {submitError && (
              <p
                role="alert"
                style={{
                  margin: 0,
                  padding: '14px 16px',
                  border: `1px solid ${color.error}`,
                  borderRadius: 2,
                  fontSize: '13.5px',
                  color: color.error,
                }}
              >
                {submitError}
              </p>
            )}

            <button
              type="submit"
              className="rw-btn-primary"
              disabled={submitting}
              style={{
                alignSelf: 'flex-start',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                minHeight: 52,
                padding: '16px 30px',
                background: color.ink,
                color: color.cream,
                border: `1px solid ${color.ink}`,
                borderRadius: 2,
                cursor: submitting ? 'progress' : 'pointer',
                opacity: submitting ? 0.7 : 1,
                fontSize: '12.5px',
                fontWeight: 500,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                transition: 'background-color 320ms ease, border-color 320ms ease',
              }}
            >
              {submitting ? 'Sending…' : 'Send message'}{' '}
              {!submitting && <span aria-hidden="true">→</span>}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  multiline = false,
  autoComplete,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  multiline?: boolean;
  autoComplete?: string;
  disabled?: boolean;
}) {
  const inputStyle: React.CSSProperties = {
    width: '100%',
    minHeight: multiline ? 150 : 52,
    padding: '14px 16px',
    background: color.field,
    border: `1px solid ${error ? color.error : 'rgba(36,24,19,0.28)'}`,
    borderRadius: 2,
    fontFamily: 'inherit',
    fontSize: 16,
    lineHeight: multiline ? 1.6 : undefined,
    color: color.ink,
    resize: multiline ? 'vertical' : undefined,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <label
        htmlFor={id}
        style={{
          fontFamily: font.mono,
          fontSize: '10.5px',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: color.inkSoft,
        }}
      >
        {label}
      </label>

      {multiline ? (
        <textarea
          id={id}
          name={id}
          rows={6}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          disabled={disabled}
          style={inputStyle}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          autoComplete={autoComplete}
          disabled={disabled}
          style={inputStyle}
        />
      )}

      {error && (
        <span
          id={`${id}-err`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '13.5px',
            color: color.error,
          }}
        >
          <span aria-hidden="true" style={{ fontFamily: font.mono }}>
            !
          </span>
          {error}
        </span>
      )}
    </div>
  );
}
