// a/app.mjs — Boris Shakarov ProtectJS v3.1 Interactive Pillars, Day Builder & Booking Validator
import { createSignal } from './protect.signals.esm.js';
import { defineContract, createBoundary, email as emailRule } from './protect.boundary.esm.js';

const PILLARS = [
  {
    title: '01 · Rest & Deep Recovery (6 Hours)',
    subtitle: 'Protect your sharpness before the lights turn on.',
    body: 'Real output starts with real recovery. Discipline around sleep and quiet morning resets lets you show up energized for your clients, your family, and the comedy stage without burning out.'
  },
  {
    title: '02 · Focused Craft & Enterprise (6 Hours)',
    subtitle: 'Zero distraction, maximum mastery behind your craft.',
    body: 'Six concentrated hours of high-execution work outperform twelve scattered hours. Whether cutting fades in Scottsdale, filming with Kokora Productions, or scaling a venture, protect your deep-focus block.'
  },
  {
    title: '03 · Family, Community & Entertainment (6 Hours)',
    subtitle: 'Uzbek hospitality, laughter, and genuine human connection.',
    body: 'Success means nothing in isolation. Dedicate real, phone-down hours to family dinners, mentoring your team, and sharing unfiltered laughs with your community.'
  },
  {
    title: '04 · Health, Mind & Creative Growth (6 Hours)',
    subtitle: 'Fitness, writing new stand-up sets, reading & spiritual grounding.',
    body: 'Invest daily into the person you are becoming — physical training, writing jokes and stories, learning new skills, and reflecting on purpose.'
  }
];

const pillarSig = createSignal(0, 'number');
const wakeSig = createSignal(6, 'number');

function fmtHour(h) {
  const hr = ((h % 24) + 24) % 24;
  const suffix = hr >= 12 ? 'PM' : 'AM';
  const twelve = hr % 12 || 12;
  return `${twelve}:00 ${suffix}`;
}

function renderPillar() {
  const el = document.getElementById('pillar-detail');
  if (!el) return;
  const idx = pillarSig.get();
  const p = PILLARS[idx] || PILLARS[0];
  document.querySelectorAll('[data-pillar]').forEach((b) => b.classList.toggle('active', Number(b.dataset.pillar) === idx));
  el.innerHTML = `
    <span class="badge badge-gold">6-Hour Lifestyle Framework</span>
    <h3 class="h3" style="font-size:1.45rem;margin-top:0.65rem;">${p.title}</h3>
    <p style="font-weight:700;color:var(--cobalt);margin:0 0 0.6rem;">${p.subtitle}</p>
    <p style="margin:0;color:#3E3A35;">${p.body}</p>
  `;
}

function renderDayBuilder() {
  const grid = document.getElementById('day-builder-grid');
  if (!grid) return;
  const start = wakeSig.get();
  const blocks = [
    ['Block 1 · Morning Mind, Health & Creative Prep', start, start + 6],
    ['Block 2 · Peak Focused Craft & Business', start + 6, start + 12],
    ['Block 3 · Family, Stage, Comedy & Community', start + 12, start + 18],
    ['Block 4 · Deep Rest & Recovery', start + 18, start + 24]
  ];
  grid.innerHTML = blocks
    .map(
      ([label, a, b]) => `
      <div style="background:var(--ivory);border:1px solid var(--border);border-left:4px solid var(--cobalt);border-radius:6px;padding:1rem;">
        <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;color:var(--gold);letter-spacing:0.08em;">${fmtHour(a)} &ndash; ${fmtHour(b)}</div>
        <strong style="color:var(--cobalt-deep);font-size:0.95rem;">${label}</strong>
      </div>`
    )
    .join('');
}

pillarSig.subscribe(renderPillar);
wakeSig.subscribe(renderDayBuilder);
renderPillar();
renderDayBuilder();

document.querySelectorAll('[data-pillar]').forEach((btn) => {
  btn.addEventListener('click', () => pillarSig.set(Number(btn.dataset.pillar)));
});
document.getElementById('wake-hour')?.addEventListener('change', (e) => {
  wakeSig.set(Number(e.target.value) || 6);
});

const BookingContract = defineContract({
  name: 'string',
  email: emailRule(),
  topic: 'string',
  msg: 'string',
});
const validateBooking = createBoundary(BookingContract, (d) => ({ ok: true, d }), {
  onViolation: 'return',
  fallback: { ok: false },
});

document.getElementById('boris-contact-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const status = document.getElementById('boris-form-status');
  const payload = {
    name: document.getElementById('b-name')?.value.trim() || '',
    email: document.getElementById('b-email')?.value.trim() || '',
    topic: document.getElementById('b-topic')?.value || 'Stand-Up Comedy Booking / Guest Spot',
    msg: document.getElementById('b-msg')?.value.trim() || '',
  };
  const res = validateBooking(payload);
  if (!res || !res.ok || payload.name.length < 2 || payload.msg.length < 6) {
    if (status) {
      status.textContent = 'Please enter your name, a valid email, and brief booking details.';
      status.style.color = '#A61B24';
    }
    return;
  }
  const sub = encodeURIComponent(`[BorisShakarov.website] ${payload.topic} — ${payload.name}`);
  const body = encodeURIComponent(`From: ${payload.name} (${payload.email})\nTopic: ${payload.topic}\n\n${payload.msg}`);
  if (status) {
    status.textContent = '✓ Inquiry validated! Opening email to contact@thefabulousexperience.com...';
    status.style.color = '#1E6B47';
  }
  window.location.href = `mailto:contact@thefabulousexperience.com?subject=${sub}&body=${body}`;
  e.target.reset();
});
