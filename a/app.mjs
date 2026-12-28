// a/app.mjs — Boris Shakarov ProtectJS v3.1 Reactive Signals & Boundary Validation Controller
import { createSignal, createComputed } from './protect.signals.esm.js';
import { defineContract, createBoundary, email as emailRule, oneOf } from './protect.boundary.esm.js';

// 1. ProtectJS Zero-Proxy Typed Signals — Interactive 24-Hour (6+6+6+6) Day Planner
const wakeHourSig = createSignal(6, 'number');
const activePillarSig = createSignal('sleep', 'string');

const PILLARS = {
  sleep: {
    roman: 'I',
    title: '6 Hours — Sleep & Rest',
    tagline: 'Deep restorative recovery as the foundation of clarity.',
    desc: 'Quality sleep isn’t wasted time — it is the bedrock of sharp cognitive performance, immune health, and emotional regulation so your remaining 18 hours run at peak capacity.',
    bullets: ['Consistent wake & wind-down anchor', 'Protects decision-making & emotional composure', 'Eliminates hustle-culture burnout'],
  },
  mastery: {
    roman: 'II',
    title: '6 Hours — Mastery Work',
    tagline: 'Focused, distraction-free craft & wealth creation.',
    desc: 'Six deliberate hours of deep mastery beat twelve hours of scattered busyness. Pour uninterrupted focus into your craft, business, leadership, and financial growth.',
    bullets: ['High-leverage craft & deep execution', 'Compounds skill & business ownership', 'Leaves guilt-free room for life outside work'],
  },
  relationships: {
    roman: 'III',
    title: '6 Hours — Relationships',
    tagline: 'Family, community, mentorship & meaningful connection.',
    desc: 'Success means nothing if the people you love only get your exhausted leftovers. Protect six daily hours for family, friends, mentors, and genuine human connection.',
    bullets: ['Present time with family & loved ones', 'Community, brotherhood & entrepreneurial circles', 'Builds lifelong emotional support & joy'],
  },
  personal: {
    roman: 'IV',
    title: '6 Hours — Personal Time',
    tagline: 'Fitness, learning, creative expression & self-evolution.',
    desc: 'Invest in your own mind, body, and creativity — training, reading, writing, comedy, reflection, and pursuing the goals that keep you alive and evolving.',
    bullets: ['Physical training, health & longevity', 'Reading, mentorship & creative pursuits', 'Daily reflection & spiritual grounding'],
  },
};

function fmtHr(h24) {
  const h = ((h24 % 24) + 24) % 24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h === 0 ? 12 : (h > 12 ? h - 12 : h);
  return `${h12}:00 ${suffix}`;
}

const scheduleSig = createComputed([wakeHourSig], () => {
  const w = wakeHourSig.get();
  return {
    personal: `${fmtHr(w)} – ${fmtHr(w + 6)}`,
    mastery: `${fmtHr(w + 6)} – ${fmtHr(w + 12)}`,
    relationships: `${fmtHr(w + 12)} – ${fmtHr(w + 18)}`,
    sleep: `${fmtHr(w + 18)} – ${fmtHr(w + 24)}`,
  };
});

function renderDayPlanner() {
  const out = document.getElementById('six-hour-schedule');
  const wakeLabel = document.getElementById('wake-hour-label');
  if (!out) return;
  const s = scheduleSig.get();
  if (wakeLabel) wakeLabel.textContent = fmtHr(wakeHourSig.get());
  out.innerHTML = `
    <div class="card"><span class="badge badge-gold">IV &bull; Personal (6h)</span><h4 style="margin:0.55rem 0 0.25rem;color:#F7F5EF;">${s.personal}</h4><p style="margin:0;font-size:0.84rem;color:#A9A9B5;">Training, learning, reflection &amp; creative craft.</p></div>
    <div class="card"><span class="badge">II &bull; Mastery Work (6h)</span><h4 style="margin:0.55rem 0 0.25rem;color:#F7F5EF;">${s.mastery}</h4><p style="margin:0;font-size:0.84rem;color:#A9A9B5;">Deep focus on craft, leadership &amp; wealth building.</p></div>
    <div class="card"><span class="badge badge-gold">III &bull; Relationships (6h)</span><h4 style="margin:0.55rem 0 0.25rem;color:#F7F5EF;">${s.relationships}</h4><p style="margin:0;font-size:0.84rem;color:#A9A9B5;">Family, community, comedy &amp; meaningful connection.</p></div>
    <div class="card"><span class="badge">I &bull; Sleep &amp; Rest (6h)</span><h4 style="margin:0.55rem 0 0.25rem;color:#F7F5EF;">${s.sleep}</h4><p style="margin:0;font-size:0.84rem;color:#A9A9B5;">Deep restorative recovery to anchor tomorrow.</p></div>
  `;
}

function renderActivePillar() {
  const key = activePillarSig.get();
  const p = PILLARS[key] || PILLARS.sleep;
  document.querySelectorAll('[data-pillar-tab]').forEach((btn) => {
    const on = btn.dataset.pillarTab === key;
    btn.classList.toggle('btn-crimson', on);
    btn.classList.toggle('btn-outline', !on);
  });
  const box = document.getElementById('pillar-detail-box');
  if (!box) return;
  box.innerHTML = `
    <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.65rem;">
      <span class="brand-roman">${p.roman}</span>
      <div>
        <div style="font-size:0.74rem;text-transform:uppercase;letter-spacing:0.14em;color:#E9CE7B;font-weight:800;">6-Hour Pillar</div>
        <h3 style="margin:0;font-size:1.35rem;">${p.title}</h3>
      </div>
    </div>
    <p style="color:#E9CE7B;font-weight:700;margin:0 0 0.5rem 0;">${p.tagline}</p>
    <p style="color:#CFCFD8;margin:0 0 1rem 0;">${p.desc}</p>
    <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:0.4rem;font-size:0.9rem;color:#EAE8E0;">
      ${p.bullets.map((b) => `<li><span style="color:#C81E2B;font-weight:900;">▸</span> ${b}</li>`).join('')}
    </ul>
  `;
}

scheduleSig.subscribe(renderDayPlanner);
activePillarSig.subscribe(renderActivePillar);
renderDayPlanner();
renderActivePillar();

document.getElementById('wake-hour-slider')?.addEventListener('input', (e) => {
  wakeHourSig.set(Number(e.target.value) || 6);
});
document.querySelectorAll('[data-pillar-tab]').forEach((btn) => {
  btn.addEventListener('click', () => activePillarSig.set(btn.dataset.pillarTab));
});

// 2. ProtectJS Boundary-Validated Speaking / Podcast / Media Inquiry Form
const InquiryContract = defineContract({
  name: 'string',
  email: emailRule(),
  topic: oneOf(['Speaking / Keynote', 'Podcast Guest', 'Book / Bulk Order', 'Business Collaboration']),
  message: 'string',
});

const validateInquiry = createBoundary(
  InquiryContract,
  (payload) => ({ ok: true, payload }),
  { onViolation: 'return', fallback: { ok: false, payload: null } }
);

const form = document.getElementById('boris-inquiry-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const statusEl = document.getElementById('boris-form-status');
    const name = document.getElementById('inq-name')?.value.trim() || '';
    const emailVal = document.getElementById('inq-email')?.value.trim() || '';
    const topic = document.getElementById('inq-topic')?.value || 'Speaking / Keynote';
    const message = document.getElementById('inq-message')?.value.trim() || '';

    const check = validateInquiry({ name, email: emailVal, topic, message });
    if (!check || !check.ok || name.length < 2 || message.length < 6) {
      if (statusEl) {
        statusEl.textContent = 'Please enter a valid name, email address, and short message.';
        statusEl.style.color = '#FF858D';
      }
      return;
    }

    const subject = encodeURIComponent(`[borisshakarov.website] ${topic} — ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${emailVal}\nTopic: ${topic}\n\n${message}`);
    if (statusEl) {
      statusEl.innerHTML = `✓ Inquiry validated! Opening your email client to send directly to <strong>contact@thefabulousexperience.com</strong> (or email us directly anytime).`;
      statusEl.style.color = '#34D399';
    }
    window.location.href = `mailto:contact@thefabulousexperience.com?subject=${subject}&body=${body}`;
    form.reset();
  });
}
