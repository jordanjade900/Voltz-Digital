import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Mail } from 'lucide-react';
import { trackEvent, trackStandardEvent } from '../lib/analytics';

interface LeadFormProps {
  initialPackage?: string;
}

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

const encodeForm = (data: FormData) => new URLSearchParams(
  Array.from(data.entries()).reduce<Record<string, string>>((acc, [key, value]) => {
    acc[key] = String(value);
    return acc;
  }, {})
).toString();

export default function LeadForm({ initialPackage = '' }: LeadFormProps) {
  const [selectedPackage, setSelectedPackage] = useState(initialPackage);
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const hasTrackedStart = useRef(false);

  useEffect(() => {
    if (initialPackage) setSelectedPackage(initialPackage);
  }, [initialPackage]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmitState('submitting');

    try {
      const formData = new FormData(form);
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encodeForm(formData),
      });

      if (!response.ok) {
        throw new Error(`Lead form returned ${response.status}`);
      }

      form.reset();
      setSelectedPackage('');
      setSubmitState('success');
      trackStandardEvent('Lead', { source: 'website_project_inquiry' });
    } catch {
      setSubmitState('error');
      trackEvent('form_error', { form: 'project_inquiry' });
    }
  };

  const handleFormStart = () => {
    if (hasTrackedStart.current) return;
    hasTrackedStart.current = true;
    trackEvent('form_start', { form: 'project_inquiry' });
  };

  if (submitState === 'success') {
    return (
      <div className="lead-form-success" role="status">
        <div className="lead-form-success-icon"><Check size={24} /></div>
        <h3>Your project enquiry is in.</h3>
        <p>We’ll review your details and get back to you shortly.</p>
        <button className="text-link" type="button" onClick={() => setSubmitState('idle')}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form
      className="lead-form"
      name="project-inquiry"
      method="POST"
      data-netlify="true"
      netlify-honeypot="bot-field"
      onSubmit={handleSubmit}
      onFocusCapture={handleFormStart}
    >
      <input type="hidden" name="form-name" value="project-inquiry" />
      <p className="hidden-field" hidden aria-hidden="true">
        <label>Do not fill this out: <input name="bot-field" tabIndex={-1} autoComplete="off" /></label>
      </p>

      <div className="lead-form-grid">
        <label>
          <span>Your name</span>
          <input name="name" type="text" autoComplete="name" required placeholder="Jordan Watts" />
        </label>
        <label>
          <span>Business email</span>
          <input name="email" type="email" autoComplete="email" required placeholder="you@business.com" />
        </label>
        <label>
          <span>Business name</span>
          <input name="business" type="text" autoComplete="organization" required placeholder="Your business" />
        </label>
        <label>
          <span>Website or social profile (optional)</span>
          <input name="website" type="text" inputMode="url" placeholder="Add a link if you have one" />
        </label>
        <label>
          <span>Package you’re considering</span>
          <select name="package" value={selectedPackage} onChange={(event) => setSelectedPackage(event.target.value)}>
            <option value="">Recommend one for me</option>
            <option value="Bronze">Bronze - $600</option>
            <option value="Silver">Silver - $1,200</option>
            <option value="Custom builds">Custom builds - starting at $2,500</option>
            <option value="Pulse">Pulse maintenance - $99/month</option>
            <option value="Supercharge">Supercharge maintenance - $169/month</option>
          </select>
        </label>
        <label>
          <span>Approximate project budget</span>
          <select name="budget" defaultValue="">
            <option value="" disabled>Select a range</option>
            <option value="Under $600">Under $600</option>
            <option value="$600–$1,000">$600-$1,000</option>
            <option value="$1,000–$2,500">$1,000-$2,500</option>
            <option value="$2,500+">$2,500+</option>
            <option value="Not sure">Not sure yet</option>
          </select>
        </label>
      </div>

      <label className="lead-form-full">
        <span>What should the website help your business achieve?</span>
        <textarea name="goal" rows={4} required placeholder="More calls, bookings, quote requests, online sales…" />
      </label>

      <label className="lead-form-consent">
        <input name="consent" type="checkbox" value="yes" required />
        <span>I agree that Voltz Digital may use these details to respond to my enquiry. See the <a href="/privacy.html" target="_blank" rel="noreferrer">Privacy Policy</a>.</span>
      </label>

      <button className="btn-primary-action lead-form-submit" type="submit" disabled={submitState === 'submitting'}>
        {submitState === 'submitting' ? 'Sending…' : 'Send project enquiry'}
        {submitState === 'submitting' ? <Mail size={18} /> : <ArrowRight size={18} />}
      </button>

      {submitState === 'error' && (
        <p className="lead-form-error" role="alert">
          We couldn’t send the form. Email <a href="mailto:voltzkxng2318@gmail.com">voltzkxng2318@gmail.com</a> and we’ll help directly.
        </p>
      )}
    </form>
  );
}
