import { PHASES, GEAR_SLOTS, GUIDE_CHAPTERS, DEFAULT_STATE } from '../data/build-data.js';
import { parsePoeItem, calculateInvokerSpirit } from './poe-parser.js';

const STORAGE_KEY = 'poe2_monk_tracker_v1';
let state = loadState();
let editingSlotId = null;
let toastTimer = null;

// Audio MP3 player state (Azure Neural pt-BR)
const audioPlayer = typeof Audio !== 'undefined' ? new Audio() : null;
let audioQueue = [];
let audioIndex = 0;
let isPlaying = false;
let isPaused = false;
let activeChapterId = null;

function cloneDefaultState() {
  return {
    level: DEFAULT_STATE.level,
    act: DEFAULT_STATE.act,
    profile: { ...DEFAULT_STATE.profile },
    stats: { ...DEFAULT_STATE.stats },
    checked: {},
    gear: {},
    notes: '',
    activeTab: DEFAULT_STATE.activeTab,
    filter: DEFAULT_STATE.filter
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultState();
    const parsed = JSON.parse(raw);
    const base = cloneDefaultState();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      stats: { ...base.stats, ...(parsed.stats || {}) },
      checked: parsed.checked && typeof parsed.checked === 'object' ? parsed.checked : {},
      gear: parsed.gear && typeof parsed.gear === 'object' ? parsed.gear : {}
    };
  } catch {
    return cloneDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2600);
}

function getAllItems() {
  return PHASES.flatMap((phase) =>
    phase.items.map((item) => ({ ...item, phaseTitle: phase.title, minLevel: phase.minLevel }))
  );
}

function getBadgeClass(type) {
  switch (type) {
    case 'skill':
      return 'badge-skill';
    case 'support':
      return 'badge-support';
    case 'spirit':
      return 'badge-spirit';
    case 'ascendancy':
      return 'badge-ascendancy';
    default:
      return 'badge-gear';
  }
}

function matchesFilter(item, filter) {
  const done = Boolean(state.checked[item.id]);
  if (filter === 'all') return true;
  if (filter === 'pending') return !done;
  if (filter === 'skill') return item.type === 'skill' || item.type === 'support';
  return item.type === filter;
}

function renderProgress() {
  const all = getAllItems();
  const doneCount = all.filter((item) => Boolean(state.checked[item.id])).length;
  const pct = all.length > 0 ? Math.round((doneCount / all.length) * 100) : 0;

  const textEl = document.getElementById('global-progress-text');
  const fillEl = document.getElementById('global-progress-fill');
  if (textEl) textEl.textContent = `${pct}% (${doneCount}/${all.length})`;
  if (fillEl) fillEl.style.width = `${pct}%`;

  const nextEl = document.getElementById('next-milestone-box');
  if (nextEl) {
    const nextItem = all.find((item) => !state.checked[item.id]);
    if (nextItem) {
      nextEl.innerHTML = `<strong>Próximo marco:</strong> ${escapeHtml(nextItem.title)} <span class="muted small">(${escapeHtml(nextItem.req)})</span>`;
    } else {
      nextEl.innerHTML = `<strong>Trilha 100% concluída!</strong> Todos os marcos principais do Monk de Gelo foram marcados.`;
    }
  }
}

function renderPhases() {
  const container = document.getElementById('phases-list');
  if (!container) return;

  const level = Math.max(1, Math.min(100, Number(state.level) || 1));
  const cardsHtml = PHASES.map((phase) => {
    const isCurrent = level >= phase.minLevel && level <= phase.maxLevel;
    const doneInPhase = phase.items.filter((i) => Boolean(state.checked[i.id])).length;
    const filteredItems = phase.items.filter((i) => matchesFilter(i, state.filter));

    if (filteredItems.length === 0 && state.filter !== 'all') {
      return '';
    }

    const itemsHtml = filteredItems
      .map((item) => {
        const isDone = Boolean(state.checked[item.id]);
        return `
          <label class="check-row ${isDone ? 'is-done' : ''}" data-item-id="${escapeHtml(item.id)}">
            <input type="checkbox" ${isDone ? 'checked' : ''} data-check-id="${escapeHtml(item.id)}" />
            <div>
              <div class="check-top">
                <span class="badge ${getBadgeClass(item.type)}">${escapeHtml(item.badge)}</span>
                <span class="check-title">${escapeHtml(item.title)}</span>
                <span class="check-req">${escapeHtml(item.req)}</span>
              </div>
              <p class="check-desc">${escapeHtml(item.desc)}</p>
            </div>
          </label>
        `;
      })
      .join('');

    return `
      <article class="phase-card ${isCurrent ? 'is-current' : ''}">
        <div class="phase-head">
          <div class="phase-title-group">
            <h3>${escapeHtml(phase.title)}</h3>
            ${isCurrent ? '<span class="badge badge-current">Fase Atual</span>' : ''}
          </div>
          <div class="phase-actions">
            <span class="phase-counter">${doneInPhase}/${phase.items.length}</span>
            <button type="button" class="btn btn-ghost btn-sm" data-phase-mark="${escapeHtml(phase.id)}">Marcar fase</button>
            <button type="button" class="btn btn-ghost btn-sm" data-phase-clear="${escapeHtml(phase.id)}">Limpar</button>
          </div>
        </div>
        <p class="muted small" style="margin-bottom: 12px;">${escapeHtml(phase.summary)}</p>
        <div class="phase-items">${itemsHtml}</div>
      </article>
    `;
  })
    .filter(Boolean)
    .join('');

  container.innerHTML =
    cardsHtml ||
    `<div class="card"><p class="muted">Nenhum item pendente para o filtro selecionado.</p></div>`;
}

function renderResistanceBadges() {
  const container = document.getElementById('res-badges');
  if (!container) return;

  const entries = [
    { key: 'resFire', label: 'Fogo', cap: 75 },
    { key: 'resCold', label: 'Gelo', cap: 75 },
    { key: 'resLightning', label: 'Raio', cap: 75 }
  ];

  const pills = entries
    .map((entry) => {
      const raw = state.stats[entry.key];
      if (raw === '' || raw === null || raw === undefined) return '';
      const val = Number(raw);
      if (Number.isNaN(val)) return '';
      const isCapped = val >= entry.cap;
      return `<span class="res-pill ${isCapped ? 'is-capped' : 'is-low'}">${escapeHtml(entry.label)}: ${val}% ${isCapped ? '✓' : `(falta ${entry.cap - val}%)`}</span>`;
    })
    .filter(Boolean)
    .join('');

  container.innerHTML = pills;
}

function renderInvokerSpiritCard() {
  const container = document.getElementById('invoker-spirit-card');
  if (!container) return;

  const body = state.gear.body;
  if (!body || (!body.es && !body.evasion)) {
    container.innerHTML = `<strong>Invoker · Lead me through Grace:</strong> Salve seu <strong>Peitoral</strong> nos slots abaixo para calcular automaticamente quanto de Espírito ele gera (1 a cada 8 ES + 1 a cada 20 Evasão).`;
    return;
  }

  const calc = calculateInvokerSpirit(body);
  container.innerHTML = `<strong>Espírito via Peitoral (Lead me through Grace):</strong> <strong>+${calc.total} Espírito</strong> <span class="muted small">(+${calc.fromEs} por ${Number(body.es) || 0} ES · +${calc.fromEv} por ${Number(body.evasion) || 0} Evasão)</span>`;
}

function renderGearGrid() {
  const container = document.getElementById('gear-grid');
  if (!container) return;

  container.innerHTML = GEAR_SLOTS.map((slot) => {
    const item = state.gear[slot.id];
    if (!item) {
      return `
        <article class="gear-card">
          <div>
            <div class="gear-slot-label">${escapeHtml(slot.label)}</div>
            <p class="gear-item-name muted">Slot vazio</p>
            <p class="gear-hint">${escapeHtml(slot.hint)}</p>
          </div>
          <div class="gear-card-foot">
            <button type="button" class="btn btn-secondary btn-sm" data-edit-slot="${escapeHtml(slot.id)}">Editar manual</button>
          </div>
        </article>
      `;
    }

    const rarityClass = `rarity-${['Normal', 'Magic', 'Rare', 'Unique'].includes(item.rarity) ? item.rarity : 'Rare'}`;
    const modsList = Array.isArray(item.mods) ? item.mods : [];
    const modsHtml =
      modsList.length > 0
        ? `<ul class="gear-mods">${modsList.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>`
        : '<p class="gear-hint">Sem modificadores listados.</p>';

    const summary =
      item.summary ||
      [item.evasion ? `EV ${item.evasion}` : '', item.es ? `ES ${item.es}` : '']
        .filter(Boolean)
        .join(' · ');

    return `
      <article class="gear-card">
        <div>
          <div class="gear-card-top">
            <div>
              <div class="gear-slot-label">${escapeHtml(slot.label)} · ${escapeHtml(item.rarity || 'Rare')}</div>
              <p class="gear-item-name ${rarityClass}">${escapeHtml(item.name || 'Item')}</p>
              ${item.baseType ? `<div class="gear-base">${escapeHtml(item.baseType)}</div>` : ''}
            </div>
            ${summary ? `<span class="gear-summary-pill">${escapeHtml(summary)}</span>` : ''}
          </div>
          ${modsHtml}
        </div>
        <div class="gear-card-foot">
          <button type="button" class="btn btn-secondary btn-sm" data-edit-slot="${escapeHtml(slot.id)}">Editar manual</button>
          <button type="button" class="btn btn-ghost btn-sm" data-clear-slot="${escapeHtml(slot.id)}">Limpar</button>
        </div>
      </article>
    `;
  }).join('');
}

function buildReportMarkdown() {
  const all = getAllItems();
  const checkedItems = all.filter((i) => Boolean(state.checked[i.id]));
  const pendingItems = all.filter((i) => !state.checked[i.id]);
  const ascendancies = checkedItems.filter((i) => i.type === 'ascendancy');
  const activeSkills = checkedItems.filter(
    (i) => i.type === 'skill' || i.type === 'support' || i.type === 'spirit'
  );

  const s = state.stats;
  const p = state.profile || {};
  const lines = [];

  lines.push('# Relatório PoE 2 1.0 · Monk de Gelo (Invoker — Cajado)');
  lines.push(`- **Plataforma:** PS5 | **Nível:** ${state.level || 1} | **Progresso:** ${state.act || 'Ato 1'}`);

  if (p.accountName || p.charName || p.poeNinjaUrl) {
    lines.push(
      `- **Conta / PSN:** ${p.accountName || '-'} | **Personagem:** ${p.charName || '-'}${
        p.poeNinjaUrl ? ` | **Link poe.ninja / PoB:** ${p.poeNinjaUrl}` : ''
      }`
    );
  }

  lines.push(
    `- **Defesa & Recursos:** Vida ${s.life || '-'} | ES ${s.es || '-'} | Evasão ${s.evasion || '-'} | Espírito ${s.spirit || '-'} | Dex ${s.dex || '-'} | Int ${s.int || '-'}`
  );

  const resAlerts = [];
  if (s.resFire !== '' && Number(s.resFire) < 75) resAlerts.push(`Fogo ${s.resFire}% (<75%)`);
  if (s.resCold !== '' && Number(s.resCold) < 75) resAlerts.push(`Gelo ${s.resCold}% (<75%)`);
  if (s.resLightning !== '' && Number(s.resLightning) < 75) {
    resAlerts.push(`Raio ${s.resLightning}% (<75%)`);
  }

  lines.push(
    `- **Resistências:** Fogo ${s.resFire || '-'}% | Gelo ${s.resCold || '-'}% | Raio ${s.resLightning || '-'}% | Caos ${s.resChaos || '-'}%${
      resAlerts.length ? ` ⚠️ **Abaixo da meta (75%):** ${resAlerts.join(', ')}` : ''
    }`
  );

  if (state.gear.body && (state.gear.body.es || state.gear.body.evasion)) {
    const calc = calculateInvokerSpirit(state.gear.body);
    lines.push(
      `- **Espírito estimado do Peitoral (Lead me through Grace):** +${calc.total} (${calc.fromEs} por ES + ${calc.fromEv} por Evasão)`
    );
  }

  lines.push('');
  lines.push('## Ascendência Invoker marcada');
  if (ascendancies.length) {
    ascendancies.forEach((a) => lines.push(`- [x] ${a.title}`));
  } else {
    lines.push('- Nenhuma ascendência marcada ainda.');
  }

  lines.push('');
  lines.push(`## Skills, Suportes & Espírito marcados (${activeSkills.length})`);
  if (activeSkills.length) {
    activeSkills.forEach((sk) => lines.push(`- [x] ${sk.title} (${sk.req})`));
  } else {
    lines.push('- Nenhuma skill marcada ainda.');
  }

  lines.push('');
  lines.push('## Próximos 5 marcos pendentes');
  if (pendingItems.length) {
    pendingItems.slice(0, 5).forEach((item) => {
      lines.push(`- [ ] ${item.title} (${item.req})`);
    });
  } else {
    lines.push('- Todos os marcos da trilha foram concluídos!');
  }

  lines.push('');
  lines.push('## Equipamentos atuais');
  let hasAnyGear = false;
  GEAR_SLOTS.forEach((slot) => {
    const item = state.gear[slot.id];
    if (!item) return;
    hasAnyGear = true;
    const meta = [item.rarity, item.baseType, item.summary].filter(Boolean).join(' · ');
    lines.push(`### ${slot.label}: ${item.name}${meta ? ` (${meta})` : ''}`);
    if (Array.isArray(item.mods) && item.mods.length) {
      item.mods.forEach((m) => lines.push(`  - ${m}`));
    }
  });
  if (!hasAnyGear) {
    lines.push('- Nenhum equipamento preenchido ainda.');
  }

  lines.push('');
  lines.push('## Dúvida / Situação atual');
  lines.push(state.notes?.trim() ? state.notes.trim() : '- (Nenhuma observação escrita)');

  return lines.join('\n');
}

function renderReportPreview() {
  const pre = document.getElementById('report-preview');
  if (pre) {
    pre.textContent = buildReportMarkdown();
  }
}

function renderGuideChapters() {
  const container = document.getElementById('guide-chapters');
  if (!container) return;

  container.innerHTML = GUIDE_CHAPTERS.map((chap) => {
    const speakingClass = activeChapterId === chap.id && isPlaying ? 'is-speaking' : '';
    const paragraphsHtml = chap.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    const bulletsHtml = chap.bullets.length
      ? `<ul>${chap.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
      : '';

    return `
      <article class="chapter-card ${speakingClass}" data-chapter-id="${escapeHtml(chap.id)}">
        <div class="chapter-head">
          <h3>${escapeHtml(chap.title)}</h3>
          <button type="button" class="btn btn-secondary btn-sm" data-speak-chapter="${escapeHtml(chap.id)}">Ouvir capítulo</button>
        </div>
        <div class="chapter-body">
          ${paragraphsHtml}
          ${bulletsHtml}
        </div>
      </article>
    `;
  }).join('');
}

function populateSlotSelect() {
  const select = document.getElementById('paste-slot-select');
  if (!select) return;
  select.innerHTML = GEAR_SLOTS.map(
    (slot) => `<option value="${escapeHtml(slot.id)}">${escapeHtml(slot.label)}</option>`
  ).join('');
}

function syncInputsFromState() {
  const levelInput = document.getElementById('quick-level');
  const actSelect = document.getElementById('quick-act');
  const notesInput = document.getElementById('user-notes');

  if (levelInput) levelInput.value = state.level || 1;
  if (actSelect) actSelect.value = state.act || 'Ato 1';
  if (notesInput) notesInput.value = state.notes || '';

  document.querySelectorAll('[data-profile]').forEach((input) => {
    const key = input.dataset.profile;
    input.value = state.profile?.[key] ?? '';
  });

  document.querySelectorAll('[data-stat]').forEach((input) => {
    const key = input.dataset.stat;
    input.value = state.stats?.[key] ?? '';
  });

  document.querySelectorAll('.chip[data-filter]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.filter === state.filter);
  });
}

function switchTab(tabId) {
  state.activeTab = tabId;
  saveState();

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    const active = panel.id === `tab-${tabId}`;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
  });

  if (tabId === 'export') {
    renderReportPreview();
  }
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

function updatePastePreview() {
  const input = document.getElementById('paste-item-input');
  const select = document.getElementById('paste-slot-select');
  const preview = document.getElementById('paste-preview');
  if (!input || !select || !preview) return;

  const raw = input.value.trim();
  if (!raw) {
    preview.hidden = true;
    preview.innerHTML = '';
    return;
  }

  const parsed = parsePoeItem(raw);
  if (!parsed) {
    preview.hidden = true;
    return;
  }

  select.value = parsed.slot;
  const slotObj = GEAR_SLOTS.find((s) => s.id === parsed.slot);
  preview.hidden = false;
  preview.innerHTML = `
    <strong>Detectado:</strong> ${escapeHtml(parsed.name)}
    ${parsed.baseType ? `<span class="muted">(${escapeHtml(parsed.baseType)})</span>` : ''}
    · Slot sugerido: <strong>${escapeHtml(slotObj ? slotObj.label : parsed.slot)}</strong>
    ${parsed.summary ? `· <span class="accent-gold">${escapeHtml(parsed.summary)}</span>` : ''}
  `;
}

function openGearModal(slotId) {
  const modal = document.getElementById('gear-modal');
  const slotObj = GEAR_SLOTS.find((s) => s.id === slotId);
  if (!modal || !slotObj) return;

  editingSlotId = slotId;
  const existing = state.gear[slotId] || {};

  document.getElementById('modal-slot-title').textContent = `Editar ${slotObj.label}`;
  document.getElementById('modal-item-name').value = existing.name || '';
  document.getElementById('modal-item-rarity').value = existing.rarity || 'Rare';
  document.getElementById('modal-item-base').value = existing.baseType || '';
  document.getElementById('modal-item-summary').value = existing.summary || '';
  document.getElementById('modal-item-evasion').value = existing.evasion || '';
  document.getElementById('modal-item-es').value = existing.es || '';
  document.getElementById('modal-item-mods').value = Array.isArray(existing.mods)
    ? existing.mods.join('\n')
    : '';

  if (typeof modal.showModal === 'function') {
    modal.showModal();
  }
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function updateAudioProgressUi() {
  const seekEl = document.getElementById('audio-seek');
  const timeEl = document.getElementById('audio-time');
  if (!audioPlayer) return;

  const duration = Number.isFinite(audioPlayer.duration) ? audioPlayer.duration : 0;
  const current = Number.isFinite(audioPlayer.currentTime) ? audioPlayer.currentTime : 0;

  if (seekEl) {
    seekEl.disabled = !isPlaying || duration <= 0;
    seekEl.value = duration > 0 ? String(Math.round((current / duration) * 100)) : '0';
  }
  if (timeEl) {
    timeEl.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
  }
}

function updateAudioUi() {
  const pauseBtn = document.getElementById('audio-pause');
  const stopBtn = document.getElementById('audio-stop');
  const statusEl = document.getElementById('audio-status');

  if (pauseBtn) {
    pauseBtn.disabled = !isPlaying;
    pauseBtn.textContent = isPaused ? 'Continuar' : 'Pausar';
  }
  if (stopBtn) {
    stopBtn.disabled = !isPlaying;
  }

  if (statusEl) {
    if (!isPlaying) {
      statusEl.textContent = 'Clique em Ouvir Guia Completo ou escolha um capítulo abaixo.';
    } else if (isPaused) {
      const chap = GUIDE_CHAPTERS.find((c) => c.id === activeChapterId);
      statusEl.textContent = chap ? `Pausado: ${chap.title}` : 'Áudio pausado.';
    } else {
      const chap = GUIDE_CHAPTERS.find((c) => c.id === activeChapterId);
      statusEl.textContent = chap ? `Tocando agora: ${chap.title}` : 'Reproduzindo guia...';
    }
  }
  updateAudioProgressUi();
  renderGuideChapters();
}

function stopAudio() {
  if (audioPlayer) {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    audioPlayer.removeAttribute('src');
  }
  audioQueue = [];
  audioIndex = 0;
  isPlaying = false;
  isPaused = false;
  activeChapterId = null;
  updateAudioUi();
}

async function playNextInQueue() {
  if (!audioPlayer) return;
  if (audioIndex >= audioQueue.length) {
    stopAudio();
    return;
  }

  const chap = audioQueue[audioIndex];
  activeChapterId = chap.id;
  audioPlayer.src = `./audio/${chap.id}.mp3`;
  const rateSelect = document.getElementById('audio-rate');
  audioPlayer.playbackRate = rateSelect ? Number(rateSelect.value) || 1 : 1;

  updateAudioUi();
  try {
    await audioPlayer.play();
  } catch {
    showToast('Não foi possível iniciar o áudio deste capítulo.');
    stopAudio();
  }
}

function startAudioForChapters(chapters) {
  if (!audioPlayer || !chapters.length) return;
  audioQueue = [...chapters];
  audioIndex = 0;
  isPlaying = true;
  isPaused = false;
  playNextInQueue();
}

function bindEvents() {
  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Quick level & act
  document.getElementById('quick-level')?.addEventListener('input', (e) => {
    state.level = Math.max(1, Math.min(100, Number(e.target.value) || 1));
    saveState();
    renderPhases();
    renderReportPreview();
  });

  document.getElementById('quick-act')?.addEventListener('change', (e) => {
    state.act = e.target.value;
    saveState();
    renderReportPreview();
  });

  // Filters
  document.querySelectorAll('.chip[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter;
      saveState();
      syncInputsFromState();
      renderPhases();
    });
  });

  // Checklist delegation
  document.getElementById('phases-list')?.addEventListener('change', (e) => {
    const checkId = e.target.dataset?.checkId;
    if (!checkId) return;
    state.checked[checkId] = e.target.checked;
    saveState();
    renderProgress();
    renderPhases();
    renderReportPreview();
  });

  document.getElementById('phases-list')?.addEventListener('click', (e) => {
    const markPhaseId = e.target.dataset?.phaseMark;
    const clearPhaseId = e.target.dataset?.phaseClear;
    if (!markPhaseId && !clearPhaseId) return;

    const targetId = markPhaseId || clearPhaseId;
    const phase = PHASES.find((p) => p.id === targetId);
    if (!phase) return;

    const value = Boolean(markPhaseId);
    phase.items.forEach((item) => {
      state.checked[item.id] = value;
    });
    saveState();
    renderProgress();
    renderPhases();
    renderReportPreview();
    showToast(value ? 'Fase marcada!' : 'Fase limpa!');
  });

  // Profile inputs
  document.querySelectorAll('[data-profile]').forEach((input) => {
    input.addEventListener('input', (e) => {
      state.profile[e.target.dataset.profile] = e.target.value;
      saveState();
      renderReportPreview();
    });
  });

  // Stats inputs
  document.querySelectorAll('[data-stat]').forEach((input) => {
    input.addEventListener('input', (e) => {
      state.stats[e.target.dataset.stat] = e.target.value;
      saveState();
      renderResistanceBadges();
      renderReportPreview();
    });
  });

  // Notes
  document.getElementById('user-notes')?.addEventListener('input', (e) => {
    state.notes = e.target.value;
    saveState();
    renderReportPreview();
  });

  // Paste box
  document.getElementById('paste-item-input')?.addEventListener('input', updatePastePreview);

  document.getElementById('paste-clear-btn')?.addEventListener('click', () => {
    const input = document.getElementById('paste-item-input');
    if (input) input.value = '';
    updatePastePreview();
  });

  document.getElementById('paste-save-btn')?.addEventListener('click', () => {
    const input = document.getElementById('paste-item-input');
    const select = document.getElementById('paste-slot-select');
    if (!input || !select) return;

    const parsed = parsePoeItem(input.value);
    if (!parsed) {
      showToast('Cole o texto de algum item primeiro.');
      return;
    }
    const targetSlot = select.value || parsed.slot;
    state.gear[targetSlot] = { ...parsed, slot: targetSlot };
    saveState();
    renderGearGrid();
    renderInvokerSpiritCard();
    renderReportPreview();
    input.value = '';
    updatePastePreview();
    showToast(`Item salvo em ${GEAR_SLOTS.find((s) => s.id === targetSlot)?.label || targetSlot}!`);
  });

  // Gear grid buttons
  document.getElementById('gear-grid')?.addEventListener('click', (e) => {
    const editId = e.target.dataset?.editSlot;
    const clearId = e.target.dataset?.clearSlot;
    if (editId) {
      openGearModal(editId);
    } else if (clearId) {
      delete state.gear[clearId];
      saveState();
      renderGearGrid();
      renderInvokerSpiritCard();
      renderReportPreview();
      showToast('Slot limpo.');
    }
  });

  // Modal events
  const modal = document.getElementById('gear-modal');
  document.getElementById('modal-close-btn')?.addEventListener('click', () => modal?.close());
  document.getElementById('modal-cancel-btn')?.addEventListener('click', () => modal?.close());

  document.getElementById('gear-modal-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editingSlotId) return;

    const name = document.getElementById('modal-item-name').value.trim();
    const rarity = document.getElementById('modal-item-rarity').value;
    const baseType = document.getElementById('modal-item-base').value.trim();
    const summary = document.getElementById('modal-item-summary').value.trim();
    const evasion = Math.max(0, Number(document.getElementById('modal-item-evasion').value) || 0);
    const es = Math.max(0, Number(document.getElementById('modal-item-es').value) || 0);
    const mods = document
      .getElementById('modal-item-mods')
      .value.split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    state.gear[editingSlotId] = {
      slot: editingSlotId,
      name: name || 'Item',
      rarity,
      baseType,
      summary,
      evasion,
      es,
      mods
    };
    saveState();
    renderGearGrid();
    renderInvokerSpiritCard();
    renderReportPreview();
    modal?.close();
    showToast('Equipamento atualizado!');
  });

  // Copy report buttons (header + export tab)
  const handleCopyReport = async () => {
    const report = buildReportMarkdown();
    const ok = await copyText(report);
    showToast(
      ok
        ? 'Relatório copiado! Agora é só colar aqui no chat com o Antigravity.'
        : 'Não foi possível copiar automático. Selecione o texto na aba Enviar p/ IA.'
    );
  };
  document.getElementById('quick-copy-btn')?.addEventListener('click', handleCopyReport);
  document.getElementById('copy-report-btn')?.addEventListener('click', handleCopyReport);

  // Backup JSON export/import & Reset
  document.getElementById('download-json-btn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poe2-monk-invoker-nv${state.level || 1}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup baixado!');
  });

  document.getElementById('import-json-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const base = cloneDefaultState();
      state = {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        stats: { ...base.stats, ...(parsed.stats || {}) },
        checked: parsed.checked && typeof parsed.checked === 'object' ? parsed.checked : {},
        gear: parsed.gear && typeof parsed.gear === 'object' ? parsed.gear : {}
      };
      saveState();
      renderAll();
      showToast('Backup importado com sucesso!');
    } catch {
      showToast('Arquivo JSON inválido.');
    } finally {
      e.target.value = '';
    }
  });

  document.getElementById('reset-all-btn')?.addEventListener('click', () => {
    if (!window.confirm('Tem certeza que deseja apagar todo o progresso e itens salvos neste navegador?')) {
      return;
    }
    state = cloneDefaultState();
    saveState();
    renderAll();
    showToast('Tudo resetado.');
  });

  // Audio controls (Azure Neural MP3)
  document.getElementById('audio-play-all')?.addEventListener('click', () => {
    startAudioForChapters(GUIDE_CHAPTERS);
  });

  document.getElementById('audio-pause')?.addEventListener('click', async () => {
    if (!audioPlayer || !isPlaying) return;
    if (isPaused) {
      isPaused = false;
      try {
        await audioPlayer.play();
      } catch {
        stopAudio();
      }
    } else {
      audioPlayer.pause();
      isPaused = true;
    }
    updateAudioUi();
  });

  document.getElementById('audio-stop')?.addEventListener('click', stopAudio);

  document.getElementById('audio-rate')?.addEventListener('change', (e) => {
    if (audioPlayer) {
      audioPlayer.playbackRate = Number(e.target.value) || 1;
    }
  });

  document.getElementById('audio-seek')?.addEventListener('input', (e) => {
    if (!audioPlayer || !Number.isFinite(audioPlayer.duration) || audioPlayer.duration <= 0) return;
    const pct = Number(e.target.value) / 100;
    audioPlayer.currentTime = pct * audioPlayer.duration;
    updateAudioProgressUi();
  });

  document.getElementById('guide-chapters')?.addEventListener('click', (e) => {
    const chapId = e.target.dataset?.speakChapter;
    if (!chapId) return;
    const chap = GUIDE_CHAPTERS.find((c) => c.id === chapId);
    if (chap) startAudioForChapters([chap]);
  });

  if (audioPlayer) {
    audioPlayer.addEventListener('timeupdate', updateAudioProgressUi);
    audioPlayer.addEventListener('loadedmetadata', updateAudioProgressUi);
    audioPlayer.addEventListener('ended', () => {
      if (!isPlaying) return;
      audioIndex += 1;
      playNextInQueue();
    });
    audioPlayer.addEventListener('error', () => {
      if (!isPlaying) return;
      showToast('Erro ao carregar o áudio deste capítulo.');
      stopAudio();
    });
  }
}

function renderAll() {
  syncInputsFromState();
  renderProgress();
  renderPhases();
  renderResistanceBadges();
  renderInvokerSpiritCard();
  renderGearGrid();
  renderReportPreview();
  renderGuideChapters();
  updateAudioUi();
  switchTab(state.activeTab || 'tracker');
}

function init() {
  populateSlotSelect();
  bindEvents();
  renderAll();
}

init();
