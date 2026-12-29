// a/app.mjs — Boris Shakarov Interactive Pillars, Flexible 24-Hour Day Designer, Audit & Booking Validator
import { createSignal } from './protect.signals.esm.js';
import { defineContract, createBoundary, email as emailRule } from './protect.boundary.esm.js';

const PILLARS = [
  {
    key: 'rest',
    short: 'Rest & Sleep',
    cls: 'p-rest',
    color: '#143A72',
    title: '01 · Rest & Deep Recovery (6 Hours)',
    subtitle: 'Protect your sharpness before the lights turn on.',
    body: 'Real output starts with real recovery. Discipline around sleep, wind-down rituals, and deliberate quiet resets lets you show up energized for your clients, your family, and the comedy stage without burning out.',
    fits: ['Deep uninterrupted nighttime sleep', 'Power recovery nap (30–60 min) on split-shift or late-show days', 'Screen-free evening wind-down & calm breathing'],
    splits: ['6h continuous overnight rest', '5h core sleep + 1h afternoon power recharge', '4h core night + 2h morning recovery after late Friday stage sets'],
    trap: 'Borrowing energy from tomorrow with 4-hour nights and living off caffeine until your craft and mood collapse.',
  },
  {
    key: 'work',
    short: 'Craft & Work',
    cls: 'p-work',
    color: '#D4A03E',
    title: '02 · Focused Craft & Enterprise (6 Hours)',
    subtitle: 'Zero distraction, maximum mastery behind your craft.',
    body: 'Six concentrated, phone-down hours of high-execution work consistently outperform twelve scattered hours. Whether cutting precision fades in Scottsdale, running business strategy, or filming episodes, protect your execution blocks.',
    fits: ['Deep client craft, sales & high-value revenue work', 'Business operations, team leadership & systems', 'Focused content filming, deal-making & studio production'],
    splits: ['4h morning deep block + 2h afternoon closing sprint', '3h morning craft + 3h afternoon studio/business', 'Three 2-hour high-focus sprints separated by movement & lunch'],
    trap: 'Mistaking 12 hours of distracted busywork, inbox-checking, and chaos for actual progress.',
  },
  {
    key: 'play',
    short: 'Family & Play',
    cls: 'p-play',
    color: '#1698A8',
    title: '03 · Family, Stage & Connection (6 Hours)',
    subtitle: 'Uzbek hospitality, laughter, and genuine human connection.',
    body: 'Success means nothing in isolation. Dedicate real, phone-down hours to family dinners, mentoring your crew, hosting Friday comedy crowds, and sharing unfiltered laughs with the people who matter most.',
    fits: ['Family meals, kids’ activities & unhurried conversation', 'Stand-up comedy nights, live events & community hospitality', 'Travel, recreation, sports, music & pure guilt-free fun'],
    splits: ['2h midday family/community lunch + 4h evening connection', '3h afternoon recharge + 3h evening dinner & comedy stage', '2h morning family routine + 2h midday social + 2h night unwind'],
    trap: 'Winning financially while becoming a stranger at your own dinner table.',
  },
  {
    key: 'growth',
    short: 'Health & Growth',
    cls: 'p-growth',
    color: '#B8352D',
    title: '04 · Health, Mind & Creative Growth (6 Hours)',
    subtitle: 'Fitness, writing new stand-up sets, reading & spiritual grounding.',
    body: 'Invest daily into the person you are becoming — strength training, nutrition, writing jokes and stories, reading, learning new skills, and quiet reflection on gratitude and purpose.',
    fits: ['Workout, mobility, desert walks & clean meal prep', 'Writing stand-up sets, journaling, reading & skill mastery', 'Prayer, meditation, mentorship & big-picture planning'],
    splits: ['2h morning workout & reading + 2h midday creative writing + 2h evening study', '3h morning mind/body launch + 3h late-afternoon skill building', '4h creative deep study + 2h fitness & meal preparation'],
    trap: 'Running on autopilot for years without upgrading your body, mind, or creative voice.',
  },
];

const PILLAR_MAP = Object.fromEntries(PILLARS.map((p) => [p.key, p]));

// Realistic 24-hour relative-from-wake patterns (each array has 24 hourly slots, 6 of each pillar!)
const PRESETS = {
  split_entrepreneur: {
    label: 'Split-Shift Entrepreneur',
    wake: 6,
    // 2h Growth -> 4h Work -> 2h Play -> 2h Work -> 2h Growth -> 4h Play -> 2h Growth -> 6h Rest = 6/6/6/6
    slots: [
      'growth', 'growth',
      'work', 'work', 'work', 'work',
      'play', 'play',
      'work', 'work',
      'growth', 'growth',
      'play', 'play', 'play', 'play',
      'growth', 'growth',
      'rest', 'rest', 'rest', 'rest', 'rest', 'rest',
    ],
  },
  barber_comedian: {
    label: 'Barber & Night Comedian',
    wake: 7,
    // 2h Growth -> 4h Work -> 2h Play -> 2h Work -> 2h Growth -> 4h Play (Stage!) -> 2h Growth (Write) -> 6h Rest
    slots: [
      'growth', 'growth',
      'work', 'work', 'work', 'work',
      'play', 'play',
      'work', 'work',
      'growth', 'growth',
      'play', 'play', 'play', 'play',
      'growth', 'growth',
      'rest', 'rest', 'rest', 'rest', 'rest', 'rest',
    ],
  },
  working_parent: {
    label: 'Working Parent Intermingled',
    wake: 6,
    // 2h Play (kids/breakfast) -> 3h Work -> 2h Growth -> 3h Work -> 4h Play (family evening) -> 4h Growth -> 6h Rest
    slots: [
      'play', 'play',
      'work', 'work', 'work',
      'growth', 'growth',
      'work', 'work', 'work',
      'play', 'play', 'play', 'play',
      'growth', 'growth', 'growth', 'growth',
      'rest', 'rest', 'rest', 'rest', 'rest', 'rest',
    ],
  },
  sprint_2h: {
    label: '2h & 3h Energy Sprints',
    wake: 6,
    // Intermingled 2h/3h alternating rhythm all day: 2G, 2W, 2P, 2W, 2G, 2P, 2W, 2G, 2P, 6R
    slots: [
      'growth', 'growth',
      'work', 'work',
      'play', 'play',
      'work', 'work',
      'growth', 'growth',
      'play', 'play',
      'work', 'work',
      'growth', 'growth',
      'play', 'play',
      'rest', 'rest', 'rest', 'rest', 'rest', 'rest',
    ],
  },
  classic_6: {
    label: 'Classic 6-6-6-6 Blocks',
    wake: 6,
    slots: [
      'growth', 'growth', 'growth', 'growth', 'growth', 'growth',
      'work', 'work', 'work', 'work', 'work', 'work',
      'play', 'play', 'play', 'play', 'play', 'play',
      'rest', 'rest', 'rest', 'rest', 'rest', 'rest',
    ],
  },
  night_owl: {
    label: 'Late-Night Creative',
    wake: 10,
    // 3h Growth -> 3h Work -> 2h Play -> 3h Work -> 4h Play (late stage/social) -> 3h Growth -> 6h Rest
    slots: [
      'growth', 'growth', 'growth',
      'work', 'work', 'work',
      'play', 'play',
      'work', 'work', 'work',
      'play', 'play', 'play', 'play',
      'growth', 'growth', 'growth',
      'rest', 'rest', 'rest', 'rest', 'rest', 'rest',
    ],
  },
};

const pillarSig = createSignal(0, 'number');
const wakeSig = createSignal(6, 'number');
const brushSig = createSignal('work', 'string');
const chunkSig = createSignal(2, 'number');
const presetSig = createSignal('split_entrepreneur', 'string');
let scheduleSlots = [...PRESETS.split_entrepreneur.slots];

function fmtHour(h) {
  const hr = ((h % 24) + 24) % 24;
  const suffix = hr >= 12 ? 'PM' : 'AM';
  const twelve = hr % 12 || 12;
  return `${twelve}:00 ${suffix}`;
}

function fmtHourShort(h) {
  const hr = ((h % 24) + 24) % 24;
  const suffix = hr >= 12 ? 'PM' : 'AM';
  const twelve = hr % 12 || 12;
  return `${twelve} ${suffix}`;
}

function renderPillar() {
  const el = document.getElementById('pillar-detail');
  if (!el) return;
  const idx = pillarSig.get();
  const p = PILLARS[idx] || PILLARS[0];
  document.querySelectorAll('[data-pillar]').forEach((b) => b.classList.toggle('active', Number(b.dataset.pillar) === idx));
  el.innerHTML = `
    <span class="badge badge-gold">6-Hour Lifestyle Pillar</span>
    <h3 class="h3" style="font-size:1.5rem;margin-top:0.65rem;">${p.title}</h3>
    <p style="font-weight:800;color:var(--cobalt);margin:0 0 0.7rem;font-size:1.02rem;">${p.subtitle}</p>
    <p style="margin:0 0 1.25rem;color:#3E3A35;font-size:0.96rem;">${p.body}</p>
    <div class="grid-3" style="gap:1rem;">
      <div style="background:var(--ivory);border:1px solid var(--border);border-radius:8px;padding:1rem;">
        <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--cobalt);letter-spacing:0.1em;margin-bottom:0.45rem;">What Belongs Here</div>
        <ul style="margin:0;padding-left:1.1rem;font-size:0.86rem;color:#3E3A35;">
          ${p.fits.map((f) => `<li style="margin-bottom:0.3rem;">${f}</li>`).join('')}
        </ul>
      </div>
      <div style="background:var(--ivory);border:1px solid var(--border);border-radius:8px;padding:1rem;">
        <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--turquoise);letter-spacing:0.1em;margin-bottom:0.45rem;">Flexible Ways to Split 6 Hours</div>
        <ul style="margin:0;padding-left:1.1rem;font-size:0.86rem;color:#3E3A35;">
          ${p.splits.map((s) => `<li style="margin-bottom:0.3rem;">${s}</li>`).join('')}
        </ul>
      </div>
      <div style="background:#FDF4F2;border:1px solid rgba(184,53,45,0.28);border-radius:8px;padding:1rem;">
        <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--crimson);letter-spacing:0.1em;margin-bottom:0.45rem;">The Trap It Prevents</div>
        <p style="margin:0;font-size:0.86rem;color:#4D201D;">${p.trap}</p>
      </div>
    </div>
  `;
}

function groupSegments(slots) {
  const segs = [];
  for (let i = 0; i < slots.length; i++) {
    const key = slots[i];
    if (segs.length && segs[segs.length - 1].key === key) {
      segs[segs.length - 1].len += 1;
    } else {
      segs.push({ key, startIdx: i, len: 1 });
    }
  }
  return segs;
}

function renderFlexibleDayBuilder() {
  const grid = document.getElementById('hour-grid-24');
  const metersEl = document.getElementById('pillar-meters');
  const bannerEl = document.getElementById('balance-coaching-banner');
  const segsEl = document.getElementById('day-segments-list');
  if (!grid) return;

  const wake = wakeSig.get();
  const counts = { rest: 0, work: 0, play: 0, growth: 0 };
  scheduleSlots.forEach((k) => { if (counts[k] !== undefined) counts[k] += 1; });

  // 1. Live Pillar Balance Meters
  if (metersEl) {
    metersEl.innerHTML = PILLARS.map((p) => {
      const hrs = counts[p.key] || 0;
      const pct = Math.min(100, Math.round((hrs / 6) * 100));
      const delta = hrs - 6;
      const deltaText = delta === 0 ? '✓ On 6h target' : delta > 0 ? `+${delta}h over 6h` : `${delta}h under 6h`;
      const deltaColor = delta === 0 ? '#1E6B47' : delta > 0 ? '#B45309' : '#B8352D';
      return `
        <div style="background:var(--ivory);border:1px solid var(--border);border-radius:8px;padding:0.75rem 0.9rem;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.4rem;">
            <strong style="font-size:0.8rem;color:var(--cobalt-deep);">${p.short}</strong>
            <span style="font-size:0.95rem;font-weight:900;color:${p.color};">${hrs}h / 6h</span>
          </div>
          <div class="meter-track"><div class="meter-fill" style="width:${pct}%;background:${p.color};"></div></div>
          <div style="font-size:0.72rem;font-weight:800;color:${deltaColor};margin-top:0.3rem;">${deltaText}</div>
        </div>
      `;
    }).join('');
  }

  // 2. Live Balance Coaching Feedback
  if (bannerEl) {
    const perfect = counts.rest === 6 && counts.work === 6 && counts.play === 6 && counts.growth === 6;
    if (perfect) {
      bannerEl.style.background = '#ECFDF5';
      bannerEl.style.border = '1px solid rgba(30,107,71,0.35)';
      bannerEl.style.color = '#14532D';
      bannerEl.textContent = '✦ Perfect 6+6+6+6 Balance Achieved! Every pillar has 6 dedicated hours intermingled to match your real life.';
    } else {
      const over = PILLARS.filter((p) => counts[p.key] > 6).map((p) => `${p.short} (${counts[p.key]}h)`);
      const under = PILLARS.filter((p) => counts[p.key] < 6).map((p) => `${p.short} (${counts[p.key]}h)`);
      bannerEl.style.background = '#FEF9EC';
      bannerEl.style.border = '1px solid rgba(212,160,62,0.55)';
      bannerEl.style.color = '#6B4408';
      bannerEl.textContent = `Custom Mix Active — Heavy on ${over.join(', ') || 'none'}; light on ${under.join(', ') || 'none'}. Click any hour tiles below to rebalance toward 6h each (or keep your custom season split!).`;
    }
  }

  // 3. Interactive 24-Hour Clock Grid
  grid.innerHTML = scheduleSlots
    .map((key, idx) => {
      const p = PILLAR_MAP[key] || PILLARS[0];
      const absHour = (wake + idx) % 24;
      const nextHour = (wake + idx + 1) % 24;
      return `
        <button type="button" class="hour-cell ${p.cls}" data-hour-idx="${idx}" title="Click to stamp ${chunkSig.get()}h of ${PILLAR_MAP[brushSig.get()]?.short}">
          <span class="hour-cell-time">${fmtHourShort(absHour)} &ndash; ${fmtHourShort(nextHour)}</span>
          <span class="hour-cell-tag">${p.short}</span>
        </button>`;
    })
    .join('');

  grid.querySelectorAll('[data-hour-idx]').forEach((cell) => {
    cell.addEventListener('click', () => {
      const startIdx = Number(cell.dataset.hourIdx || 0);
      const brush = brushSig.get();
      const len = chunkSig.get();
      for (let k = 0; k < len; k++) {
        scheduleSlots[(startIdx + k) % 24] = brush;
      }
      document.querySelectorAll('.preset-pill').forEach((b) => b.classList.remove('active'));
      renderFlexibleDayBuilder();
    });
  });

  // 4. Contiguous Intermingled Segment Breakdown + Reorder / Split Controls
  if (segsEl) {
    const segs = groupSegments(scheduleSlots);
    segsEl.innerHTML = segs
      .map((seg, sIdx) => {
        const p = PILLAR_MAP[seg.key] || PILLARS[0];
        const startH = wake + seg.startIdx;
        const endH = startH + seg.len;
        const canUp = sIdx > 0;
        const canDown = sIdx < segs.length - 1;
        const canSplit = seg.len >= 2;
        return `
          <div class="segment-row" style="border-left:5px solid ${p.color};">
            <div>
              <div style="font-size:0.74rem;font-weight:900;text-transform:uppercase;color:${p.color};letter-spacing:0.08em;">
                ${fmtHour(startH)} &ndash; ${fmtHour(endH)} &middot; <strong>${seg.len} hr${seg.len === 1 ? '' : 's'}</strong>
              </div>
              <strong style="color:var(--cobalt-deep);font-size:0.96rem;">${p.short}</strong>
            </div>
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;align-items:center;">
              <button type="button" class="seg-ctrl-btn" data-seg-move="-1" data-seg-idx="${sIdx}" ${canUp ? '' : 'disabled style="opacity:0.4;cursor:not-allowed;"'}>↑ Earlier</button>
              <button type="button" class="seg-ctrl-btn" data-seg-move="1" data-seg-idx="${sIdx}" ${canDown ? '' : 'disabled style="opacity:0.4;cursor:not-allowed;"'}>↓ Later</button>
              ${
                canSplit
                  ? `<button type="button" class="seg-ctrl-btn" data-seg-split="${sIdx}" title="Split this block in half and insert another pillar">✂️ Split (${Math.floor(seg.len / 2)}h + ${Math.ceil(seg.len / 2)}h)</button>`
                  : ''
              }
            </div>
          </div>`;
      })
      .join('');

    segsEl.querySelectorAll('[data-seg-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sIdx = Number(btn.dataset.segIdx);
        const dir = Number(btn.dataset.segMove);
        const curSegs = groupSegments(scheduleSlots);
        const target = sIdx + dir;
        if (target < 0 || target >= curSegs.length) return;
        const copy = [...curSegs];
        const tmp = copy[sIdx];
        copy[sIdx] = copy[target];
        copy[target] = tmp;
        scheduleSlots = copy.flatMap((s) => Array(s.len).fill(s.key));
        document.querySelectorAll('.preset-pill').forEach((b) => b.classList.remove('active'));
        renderFlexibleDayBuilder();
      });
    });

    segsEl.querySelectorAll('[data-seg-split]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sIdx = Number(btn.dataset.segSplit);
        const curSegs = groupSegments(scheduleSlots);
        const seg = curSegs[sIdx];
        if (!seg || seg.len < 2) return;
        const brush = brushSig.get();
        const alt = brush !== seg.key ? brush : PILLARS.find((p) => p.key !== seg.key)?.key || 'play';
        const half = Math.floor(seg.len / 2);
        for (let i = seg.startIdx + half; i < seg.startIdx + seg.len; i++) {
          scheduleSlots[i] = alt;
        }
        document.querySelectorAll('.preset-pill').forEach((b) => b.classList.remove('active'));
        renderFlexibleDayBuilder();
      });
    });
  }
}

function initWakeHourSelect() {
  const sel = document.getElementById('wake-hour');
  if (!sel) return;
  const labels = {
    4: '4:00 AM (Ultra-Early Riser)',
    5: '5:00 AM (Early Riser)',
    6: '6:00 AM (Classic Balanced)',
    7: '7:00 AM (Entrepreneur Rhythm)',
    8: '8:00 AM (Creator Rhythm)',
    9: '9:00 AM (Late Morning Start)',
    10: '10:00 AM (Late-Night Performer)',
  };
  sel.innerHTML = Array.from({ length: 24 }, (_, h) => {
    const lbl = labels[h] || `${fmtHour(h)}`;
    return `<option value="${h}" ${h === wakeSig.get() ? 'selected' : ''}>${lbl}</option>`;
  }).join('');
  sel.addEventListener('change', (e) => {
    wakeSig.set(Number(e.target.value) || 0);
  });
}

function initDailyAudit() {
  const ids = ['rest', 'work', 'play', 'growth'];
  const els = Object.fromEntries(ids.map((k) => [k, document.getElementById(`audit-${k}`)]));
  const out = document.getElementById('audit-result-card');
  if (!els.rest || !out) return;

  const update = () => {
    const vals = Object.fromEntries(ids.map((k) => [k, Number(els[k]?.value || 0)]));
    ids.forEach((k) => {
      const vEl = document.getElementById(`audit-${k}-val`);
      if (vEl) vEl.textContent = `${vals[k]} hrs`;
    });
    const total = vals.rest + vals.work + vals.play + vals.growth;
    const deviation = ids.reduce((s, k) => s + Math.abs(vals[k] - 6), 0);
    const score = Math.max(15, Math.min(100, Math.round(100 - deviation * 4.5)));
    const lowestKey = ids.reduce((minK, k) => (vals[k] < vals[minK] ? k : minK), 'rest');
    const highestKey = ids.reduce((maxK, k) => (vals[k] > vals[maxK] ? k : maxK), 'work');
    const lowP = PILLAR_MAP[lowestKey];
    const highP = PILLAR_MAP[highestKey];

    out.innerHTML = `
      <span class="badge badge-gold">Your 6-Hour Lifestyle Score</span>
      <div style="display:flex;align-items:baseline;gap:0.75rem;margin:0.65rem 0 0.5rem;">
        <span style="font-family:Georgia,serif;font-size:3rem;font-weight:700;color:var(--cobalt-deep);line-height:1;">${score}%</span>
        <span style="font-size:0.88rem;font-weight:700;color:${total === 24 ? '#1E6B47' : '#B45309'};">Total Mapped: ${total} / 24 hrs</span>
      </div>
      <p style="margin:0 0 0.9rem;font-size:0.94rem;color:#3E3A35;">
        ${
          score >= 90
            ? 'Your 24 hours are remarkably close to the 6+6+6+6 equilibrium. Keep protecting your boundaries!'
            : `Right now, <strong>${highP.short} (${vals[highestKey]}h)</strong> is crowding out <strong>${lowP.short} (${vals[lowestKey]}h)</strong>. Reclaiming even <strong>2 hours</strong> from ${highP.short} into a dedicated 2-hour ${lowP.short} block will dramatically lift your daily energy.`
        }
      </p>
      <a href="#blueprint-designer" class="btn btn-gold" style="width:100%;">Rebalance Your 24 Hours Above &uarr;</a>
    `;
  };
  ids.forEach((k) => els[k]?.addEventListener('input', update));
  update();
}

// Wire subscriptions & events
pillarSig.subscribe(renderPillar);
wakeSig.subscribe(renderFlexibleDayBuilder);
brushSig.subscribe(renderFlexibleDayBuilder);
chunkSig.subscribe(renderFlexibleDayBuilder);

initWakeHourSelect();
renderPillar();
renderFlexibleDayBuilder();
initDailyAudit();

document.querySelectorAll('[data-pillar]').forEach((btn) => {
  btn.addEventListener('click', () => pillarSig.set(Number(btn.dataset.pillar)));
});

document.querySelectorAll('[data-brush]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-brush]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    brushSig.set(btn.dataset.brush);
  });
});

document.querySelectorAll('[data-chunk]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-chunk]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    chunkSig.set(Number(btn.dataset.chunk) || 2);
  });
});

document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.preset;
    const preset = PRESETS[key];
    if (!preset) return;
    document.querySelectorAll('[data-preset]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    presetSig.set(key);
    scheduleSlots = [...preset.slots];
    wakeSig.set(preset.wake);
    const sel = document.getElementById('wake-hour');
    if (sel) sel.value = String(preset.wake);
    renderFlexibleDayBuilder();
  });
});

document.getElementById('copy-blueprint-btn')?.addEventListener('click', async () => {
  const wake = wakeSig.get();
  const segs = groupSegments(scheduleSlots);
  const lines = [
    'MY 6-HOUR LIFESTYLE 24-HOUR BLUEPRINT (borisshakarov.website/6hourlifestyle)',
    `Wake-Up: ${fmtHour(wake)}`,
    '--------------------------------------------------',
    ...segs.map((s) => `${fmtHour(wake + s.startIdx)} – ${fmtHour(wake + s.startIdx + s.len)} (${s.len}h) · ${PILLAR_MAP[s.key]?.short}`),
  ];
  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    const st = document.getElementById('blueprint-copy-status');
    if (st) st.textContent = '✓ Copied your custom 24-hour blueprint to clipboard!';
  } catch {
    const st = document.getElementById('blueprint-copy-status');
    if (st) st.textContent = 'Schedule ready — use Print Schedule to save as PDF.';
  }
});

document.getElementById('print-blueprint-btn')?.addEventListener('click', () => window.print());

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
    status.textContent = '✓ Inquiry verified! Opening email to contact@thefabulousexperience.com...';
    status.style.color = '#1E6B47';
  }
  window.location.href = `mailto:contact@thefabulousexperience.com?subject=${sub}&body=${body}`;
  e.target.reset();
});
