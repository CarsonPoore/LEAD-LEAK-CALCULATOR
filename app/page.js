'use client';

import { useState, useEffect, useMemo } from 'react';
import './globals.css';

// ============================================================
// COPPERLEAF LEAD LEAK CALCULATOR
// ============================================================
// Deployed via Vercel · Unlisted page · Pure white · Fluid responsive
//
// URL PRE-FILL for personalized email campaigns:
// ?inq=60&conv=20&val=8500&tier=t4  → lands user on step 2
// ============================================================

const GHL_BOOKING_URL = 'https://api.leadconnectorhq.com/widget/bookings/copperleaf-discovery-call';

const COLORS = {
  bg: '#FFFFFF',
  surfaceAlt: '#FAF7F2',
  border: '#E8E1D4',
  text: '#1A1612',
  textMuted: '#5C5244',
  textSubtle: '#A39781',
  copper: '#B97333',
  copperDark: '#7A492D',
  sage: '#798367',
};

const SPEED_TIERS = [
  { id: 't1', label: 'Under 5 minutes',  mult: 1.00, desc: 'Elite. You already own the moment of intent.' },
  { id: 't2', label: '5 – 15 minutes',   mult: 0.85, desc: 'Strong. Small gains still available.' },
  { id: 't3', label: '15 – 60 minutes',  mult: 0.65, desc: "You're losing about a third of winnable deals." },
  { id: 't4', label: '1 – 4 hours',      mult: 0.45, desc: 'A competitor has likely already responded.' },
  { id: 't5', label: '4 – 24 hours',     mult: 0.30, desc: 'Cold by the time you reach them.' },
  { id: 't6', label: 'Over 24 hours',    mult: 0.20, desc: 'Most leads are gone before you dial.' },
];

const MAX_REALISTIC_CONVERSION = 0.60;

const TYPE = {
  hero: 'clamp(2.25rem, 7.5vw, 5.25rem)',
  heroMoney: 'clamp(3rem, 13vw, 8rem)',
  annualMoney: 'clamp(2.5rem, 9vw, 5rem)',
  sectionH: 'clamp(1.5rem, 3.5vw, 2rem)',
  diagnosis: 'clamp(1.125rem, 2.5vw, 1.5rem)',
  body: 'clamp(1rem, 1.3vw, 1.125rem)',
  rowValue: 'clamp(1.125rem, 2vw, 1.5rem)',
};

const fmtMoney = (n) => {
  if (!isFinite(n)) return '$0';
  return '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
};
const fmtPct = (n) => `${(n * 100).toFixed(1)}%`;

export default function LeadLeakCalculator() {
  const [step, setStep] = useState(1);
  const [inquiries, setInquiries] = useState('');
  const [conversion, setConversion] = useState('');
  const [jobValue, setJobValue] = useState('');
  const [speedId, setSpeedId] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const pre = document.createElement('link');
    pre.rel = 'preconnect';
    pre.href = 'https://fonts.googleapis.com';
    document.head.appendChild(pre);

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap';
    document.head.appendChild(link);

    if (!document.querySelector('script[src*="form_embed.js"]')) {
      const s = document.createElement('script');
      s.src = 'https://link.msgsndr.com/js/form_embed.js';
      s.type = 'text/javascript';
      s.async = true;
      document.body.appendChild(s);
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const qInq = params.get('inq');
      const qConv = params.get('conv');
      const qVal = params.get('val');
      const qTier = params.get('tier');

      if (qInq) setInquiries(qInq);
      if (qConv) setConversion(qConv);
      if (qVal) setJobValue(qVal);
      if (qTier && SPEED_TIERS.find((t) => t.id === qTier)) setSpeedId(qTier);

      if (qInq && qConv && qVal && qTier) {
        setTimeout(() => setStep(2), 200);
      }
    } catch (_) { /* no-op */ }

    setMounted(true);
  }, []);

  const parsed = useMemo(() => {
    const inq = parseFloat(inquiries);
    const conv = parseFloat(conversion) / 100;
    const val = parseFloat(jobValue);
    const tier = SPEED_TIERS.find((t) => t.id === speedId);
    return {
      inq: isFinite(inq) && inq > 0 ? inq : null,
      conv: isFinite(conv) && conv > 0 && conv < 1 ? conv : null,
      val: isFinite(val) && val > 0 ? val : null,
      tier: tier || null,
    };
  }, [inquiries, conversion, jobValue, speedId]);

  const canCalculate = parsed.inq && parsed.conv && parsed.val && parsed.tier;

  const results = useMemo(() => {
    if (!canCalculate) return null;
    const { inq, conv, val, tier } = parsed;
    const theoreticalMax = Math.min(conv / tier.mult, MAX_REALISTIC_CONVERSION);
    const gap = Math.max(theoreticalMax - conv, 0);
    return {
      theoreticalMax,
      currentConv: conv,
      gap,
      currentMonthlyRevenue: inq * conv * val,
      potentialMonthlyRevenue: inq * theoreticalMax * val,
      monthlyLeak: inq * gap * val,
      annualLeak: inq * gap * val * 12,
      missedJobsPerMonth: inq * gap,
      tier,
    };
  }, [canCalculate, parsed]);

  const handleReveal = () => canCalculate && setStep(2);
  const reset = () => setStep(1);

  const serif = { fontFamily: "'Fraunces', Georgia, serif" };
  const sans = { fontFamily: "'DM Sans', system-ui, sans-serif" };
  const mono = { fontFamily: "'DM Mono', 'Courier New', monospace" };

  const bookingUrlWithContext = useMemo(() => {
    if (!results) return GHL_BOOKING_URL;
    const p = new URLSearchParams({
      leak_monthly: Math.round(results.monthlyLeak),
      leak_annual: Math.round(results.annualLeak),
      response_time: parsed.tier.label,
      inquiries: parsed.inq,
      current_conversion: (parsed.conv * 100).toFixed(1),
      avg_job_value: parsed.val,
      source: 'lead-leak-calculator',
    });
    return `${GHL_BOOKING_URL}?${p.toString()}`;
  }, [results, parsed]);

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: COLORS.bg,
        color: COLORS.text,
        ...sans,
        opacity: mounted ? 1 : 0,
        transition: 'opacity 400ms ease',
        paddingTop: 'clamp(2rem, 6vw, 4rem)',
        paddingBottom: 'clamp(2rem, 6vw, 4rem)',
        paddingLeft: 'clamp(1.25rem, 4vw, 2rem)',
        paddingRight: 'clamp(1.25rem, 4vw, 2rem)',
      }}
    >
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        {/* KICKER */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 'clamp(1.5rem, 3vw, 2rem)' }}>
          <div style={{ width: 28, height: 1, backgroundColor: COLORS.copper }} />
          <span style={{ ...mono, color: COLORS.copper, letterSpacing: '0.22em', fontSize: '0.7rem', textTransform: 'uppercase' }}>
            The Lead Leak Calculator
          </span>
        </div>

        {/* HEADLINE */}
        <h1 style={{ ...serif, fontWeight: 500, lineHeight: 0.98, letterSpacing: '-0.02em', fontSize: TYPE.hero, marginBottom: 'clamp(1rem, 2vw, 1.5rem)', marginTop: 0 }}>
          How much revenue is walking out{' '}
          <em style={{ color: COLORS.copper, fontStyle: 'italic', fontWeight: 500 }}>
            the back door
          </em>
          ?
        </h1>

        <p style={{ color: COLORS.textMuted, lineHeight: 1.55, maxWidth: '36ch', fontSize: TYPE.body, marginBottom: 'clamp(2.5rem, 6vw, 4rem)', marginTop: 0 }}>
          Slow response time is the quietest killer of contractor revenue.
          Four questions. One honest number.
        </p>

        {/* -------- STEP 1: INPUTS -------- */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(1.5rem, 3vw, 2rem)' }}>
            <Input label="Monthly inquiries" sublabel="Calls, form fills, DMs, referrals — all of it" value={inquiries} onChange={setInquiries} placeholder="e.g. 60" prefix="#" mono={mono} sans={sans} />
            <Input label="Current conversion rate" sublabel="Of those inquiries, what % actually become jobs?" value={conversion} onChange={setConversion} placeholder="e.g. 20" suffix="%" mono={mono} sans={sans} />
            <Input label="Average job value" sublabel="Revenue per closed job, on average" value={jobValue} onChange={setJobValue} placeholder="e.g. 8500" prefix="$" mono={mono} sans={sans} />

            <div>
              <label style={{ ...sans, fontWeight: 600, color: COLORS.text, marginBottom: '0.25rem', display: 'block' }}>
                Typical response time
              </label>
              <p style={{ color: COLORS.textMuted, fontSize: '0.875rem', marginBottom: '1rem', marginTop: 0 }}>
                From inquiry received to human actually contacting them.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.5rem' }}>
                {SPEED_TIERS.map((t) => {
                  const active = speedId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSpeedId(t.id)}
                      className={active ? 'speed-btn active' : 'speed-btn'}
                      style={{ ...sans }}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleReveal}
              disabled={!canCalculate}
              className="primary-btn"
              style={{ ...sans }}
            >
              Show me the number →
            </button>
          </div>
        )}

        {/* -------- STEP 2: REVEAL + BREAKDOWN + BOOKING -------- */}
        {step === 2 && results && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(2rem, 5vw, 3rem)', animation: 'fadeIn 500ms ease' }}>
            <div>
              <p style={{ ...mono, color: COLORS.textMuted, letterSpacing: '0.22em', fontSize: '0.7rem', marginBottom: '1rem', textTransform: 'uppercase', marginTop: 0 }}>
                Your estimated monthly leak
              </p>
              <div style={{ ...serif, color: COLORS.copper, fontSize: TYPE.heroMoney, lineHeight: 0.9, fontWeight: 500, letterSpacing: '-0.03em', marginBottom: '0.75rem', wordBreak: 'break-all' }}>
                {fmtMoney(results.monthlyLeak)}
              </div>
              <p style={{ color: COLORS.textMuted, fontSize: TYPE.body, marginBottom: '0.5rem', marginTop: 0 }}>
                That's <span style={{ color: COLORS.text, ...mono, fontWeight: 500 }}>{fmtMoney(results.annualLeak)}</span> a year.
              </p>
              <p style={{ color: COLORS.textMuted, fontSize: '1rem', marginTop: 0 }}>
                Roughly <span style={{ color: COLORS.text, fontWeight: 600 }}>{results.missedJobsPerMonth.toFixed(1)} jobs/month</span> lost to speed — not price, not craft.
              </p>
            </div>

            <div style={{ borderTop: `1px solid ${COLORS.border}` }}>
              <Row label="Monthly inquiries" value={`${parsed.inq}`} mono={mono} />
              <Row label="Current conversion" value={fmtPct(results.currentConv)} mono={mono} />
              <Row label="Conversion at <5-min response" value={fmtPct(results.theoreticalMax)} mono={mono} sage />
              <Row label="Current monthly revenue" value={fmtMoney(results.currentMonthlyRevenue)} mono={mono} />
              <Row label="Potential monthly revenue" value={fmtMoney(results.potentialMonthlyRevenue)} mono={mono} sage />
              <Row label="Missed jobs per month" value={results.missedJobsPerMonth.toFixed(1)} mono={mono} />
              <Row label="Monthly leak" value={fmtMoney(results.monthlyLeak)} mono={mono} copper />
              <Row label="Annual leak" value={fmtMoney(results.annualLeak)} mono={mono} copper />
            </div>

            <div style={{ padding: 'clamp(1.5rem, 3vw, 2rem)', backgroundColor: COLORS.surfaceAlt, border: `1px solid ${COLORS.border}` }}>
              <p style={{ ...mono, color: COLORS.textMuted, letterSpacing: '0.22em', fontSize: '0.7rem', marginBottom: '0.75rem', textTransform: 'uppercase', marginTop: 0 }}>
                What this means
              </p>
              <p style={{ ...serif, fontWeight: 500, lineHeight: 1.3, fontSize: TYPE.diagnosis, marginBottom: '1rem', marginTop: 0 }}>
                {results.tier.desc}
              </p>
              <p style={{ color: COLORS.textMuted, fontSize: '0.9375rem', lineHeight: 1.6, marginTop: 0 }}>
                Contractors that respond in under 5 minutes close roughly{' '}
                <span style={{ color: COLORS.text, fontWeight: 600 }}>3–5× more of the same leads</span>
                {' '}— same ads, same website, same crew. The only variable is speed.
                Most lose to whoever picked up the phone first.
              </p>
            </div>

            <div>
              <h3 style={{ ...serif, fontWeight: 500, letterSpacing: '-0.01em', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', marginBottom: '0.75rem', marginTop: 0 }}>
                Ready to plug the leak?
              </h3>
              <p style={{ color: COLORS.textMuted, fontSize: TYPE.body, marginBottom: 'clamp(1.5rem, 3vw, 2rem)', maxWidth: '52ch', marginTop: 0 }}>
                Book a free 30-minute Speed-to-Lead Audit. We'll map your exact
                leak points and show you the three highest-leverage fixes. No
                pitch deck, no upsell.
              </p>

              <div style={{ border: `1px solid ${COLORS.border}`, backgroundColor: COLORS.bg, overflow: 'hidden' }}>
                <iframe
                  src={bookingUrlWithContext}
                  id="copperleaf-discovery-call"
                  title="Book a Speed-to-Lead Audit"
                  style={{ width: '100%', minHeight: 780, border: 'none', display: 'block' }}
                  scrolling="no"
                />
              </div>
            </div>

            <button type="button" onClick={reset} className="text-link" style={{ ...sans }}>
              ← Run another scenario
            </button>
          </div>
        )}

        {/* FOOTER */}
        <div style={{ marginTop: 'clamp(3rem, 8vw, 5rem)', paddingTop: '2rem', borderTop: `1px solid ${COLORS.border}`, color: COLORS.textSubtle, ...mono, fontSize: '0.75rem', lineHeight: 1.6 }}>
          <p style={{ marginBottom: '0.25rem', marginTop: 0 }}>
            Copperleaf Marketing · Lead-leak model derived from public
            speed-to-lead research (MIT, HBR, Lead Response Management Study).
          </p>
          <p style={{ marginTop: 0 }}>Estimates are directional, not guarantees. Real results vary by trade, ticket, and ad source.</p>
        </div>
      </div>
    </div>
  );
}

function Input({ label, sublabel, value, onChange, placeholder, prefix, suffix, mono, sans }) {
  return (
    <div>
      <label style={{ ...sans, fontWeight: 600, color: COLORS.text, marginBottom: '0.25rem', display: 'block' }}>
        {label}
      </label>
      {sublabel && (
        <p style={{ color: COLORS.textMuted, fontSize: '0.875rem', marginBottom: '0.75rem', marginTop: 0 }}>
          {sublabel}
        </p>
      )}
      <div style={{ display: 'flex', alignItems: 'center', border: `1px solid ${COLORS.border}`, backgroundColor: COLORS.bg }}>
        {prefix && (
          <span style={{ paddingLeft: '1rem', paddingRight: '0.5rem', color: COLORS.textSubtle, ...mono, fontSize: '1.0625rem' }}>
            {prefix}
          </span>
        )}
        <input
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ flex: 1, padding: '1rem 0.5rem', background: 'transparent', outline: 'none', color: COLORS.text, border: 'none', width: '100%', minWidth: 0, ...mono, fontSize: '1.0625rem' }}
        />
        {suffix && (
          <span style={{ paddingLeft: '0.5rem', paddingRight: '1rem', color: COLORS.textSubtle, ...mono, fontSize: '1.0625rem' }}>
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, mono, copper, sage }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem', padding: '1rem 0', borderBottom: `1px solid ${COLORS.border}` }}>
      <span style={{ color: COLORS.textMuted, letterSpacing: '0.08em', fontSize: '0.8125rem', flex: '1 1 auto', minWidth: 0, textTransform: 'uppercase' }}>
        {label}
      </span>
      <span style={{ ...mono, color: copper ? COLORS.copper : sage ? COLORS.sage : COLORS.text, fontWeight: copper ? 500 : 400, fontSize: TYPE.rowValue, flexShrink: 0, textAlign: 'right' }}>
        {value}
      </span>
    </div>
  );
}
