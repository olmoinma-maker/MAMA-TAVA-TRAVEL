/* ============================================================
   MAMA TAVA TRAVEL — Quote Wizard
   Multi-step inquiry builder → WhatsApp message generator
   ============================================================ */

'use strict';

const WHATSAPP_NUMBER = '529540000000'; // Replace with real number

// Wizard state
const state = {
  service:     '',
  dates:       '',
  travelers:   '',
  destination: '',
  budget:      '',
  preferences: '',
  name:        '',
  email:       '',
  phone:       '',
};

let currentStep = 1;
const totalSteps = 7;

/* ============================================================
   STEP NAVIGATION
   ============================================================ */
function goToStep(step) {
  if (step < 1 || step > totalSteps) return;

  // Hide all steps
  document.querySelectorAll('.wizard__step').forEach(el => {
    el.classList.remove('active');
  });

  // Show target step
  const target = document.querySelector(`[data-step="${step}"]`);
  if (target) {
    target.classList.add('active');
    target.style.animation = 'fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both';
  }

  // Update progress dots
  document.querySelectorAll('.progress-step').forEach((dot, i) => {
    const stepNum = i + 1;
    dot.classList.remove('active', 'completed');
    if (stepNum === step)  dot.classList.add('active');
    if (stepNum < step)    dot.classList.add('completed');
  });

  // Update nav buttons
  const prevBtn = document.querySelector('.wizard-prev');
  const nextBtn = document.querySelector('.wizard-next');

  if (prevBtn) prevBtn.style.visibility = step === 1 ? 'hidden' : 'visible';
  if (nextBtn) {
    if (step === totalSteps) {
      nextBtn.style.display = 'none';
    } else {
      nextBtn.style.display = 'inline-flex';
    }
  }

  currentStep = step;

  // If summary step, render it
  if (step === totalSteps) renderSummary();
}

function nextStep() {
  if (!validateStep(currentStep)) return;
  collectStepData(currentStep);
  goToStep(currentStep + 1);
}

function prevStep() {
  goToStep(currentStep - 1);
}

/* ============================================================
   VALIDATION
   ============================================================ */
function validateStep(step) {
  switch (step) {
    case 1:
      if (!state.service) {
        showStepError('Por favor selecciona un tipo de servicio.');
        return false;
      }
      return true;
    case 6:
      const name = document.getElementById('q-name')?.value.trim();
      if (!name) {
        showStepError('Por favor ingresa tu nombre.');
        return false;
      }
      return true;
    default:
      return true;
  }
}

function showStepError(msg) {
  const existing = document.querySelector('.step-error');
  if (existing) existing.remove();

  const err = document.createElement('p');
  err.className = 'step-error';
  err.textContent = msg;
  err.style.cssText = `
    color: #EB5757; font-size: 0.85rem;
    margin-top: 12px; padding: 8px 12px;
    background: rgba(235,87,87,0.1);
    border: 1px solid rgba(235,87,87,0.3);
    border-radius: 8px;
  `;

  const currentStepEl = document.querySelector('.wizard__step.active');
  if (currentStepEl) currentStepEl.appendChild(err);

  setTimeout(() => err.remove(), 4000);
}

/* ============================================================
   DATA COLLECTION
   ============================================================ */
function collectStepData(step) {
  switch (step) {
    case 1:
      const sel = document.querySelector('.option-card.selected');
      state.service = sel ? sel.dataset.value : '';
      break;
    case 2:
      state.dates     = document.getElementById('q-dates')?.value     || '';
      state.travelers = document.getElementById('q-travelers')?.value || '';
      break;
    case 3:
      state.destination = document.getElementById('q-destination')?.value || '';
      break;
    case 4:
      state.budget = document.getElementById('q-budget-val')?.textContent || '';
      break;
    case 5:
      state.preferences = document.getElementById('q-prefs')?.value || '';
      break;
    case 6:
      state.name  = document.getElementById('q-name')?.value  || '';
      state.email = document.getElementById('q-email')?.value || '';
      state.phone = document.getElementById('q-phone')?.value || '';
      break;
  }
}

/* ============================================================
   OPTION CARD SELECTION
   ============================================================ */
document.querySelectorAll('.option-card').forEach(card => {
  card.addEventListener('click', () => {
    const parent = card.closest('.option-cards');
    if (parent) {
      parent.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
    }
    card.classList.add('selected');

    // Store value
    if (card.closest('[data-step="1"]')) {
      state.service = card.dataset.value || card.querySelector('.option-card__title')?.textContent || '';
    }
  });
});

/* ============================================================
   BUDGET SLIDER
   ============================================================ */
const budgetSlider  = document.getElementById('q-budget');
const budgetDisplay = document.getElementById('q-budget-val');
const budgetRanges  = [
  'Hasta $200 USD',
  '$200 – $500 USD',
  '$500 – $1,000 USD',
  '$1,000 – $2,000 USD',
  'Más de $2,000 USD',
  'Sin límite definido'
];

if (budgetSlider && budgetDisplay) {
  function updateBudget() {
    const idx = parseInt(budgetSlider.value);
    budgetDisplay.textContent = budgetRanges[idx] || budgetRanges[0];

    // Update slider gradient
    const pct = (idx / (budgetRanges.length - 1)) * 100;
    budgetSlider.style.setProperty('--pct', pct + '%');
  }

  budgetSlider.addEventListener('input', updateBudget);
  updateBudget();
}

/* ============================================================
   SUMMARY RENDER
   ============================================================ */
function renderSummary() {
  // Collect final step data
  collectStepData(6);

  const labels = {
    service:      'Tipo de servicio',
    dates:        'Fechas deseadas',
    travelers:    'Número de viajeros',
    destination:  'Destino / Experiencia',
    budget:       'Presupuesto estimado',
    preferences:  'Preferencias adicionales',
    name:         'Nombre',
    email:        'Email',
    phone:        'Teléfono / WhatsApp',
  };

  const list = document.querySelector('.summary-list');
  if (!list) return;

  list.innerHTML = Object.entries(state).map(([key, val]) => {
    if (!val) return '';
    return `
      <div class="summary-item">
        <span class="summary-item__label">${labels[key] || key}</span>
        <span class="summary-item__val">${val}</span>
      </div>
    `;
  }).join('');
}

/* ============================================================
   WHATSAPP MESSAGE GENERATOR
   ============================================================ */
function buildWhatsAppMessage() {
  collectStepData(currentStep - 1);

  const lines = [
    '🌊 *SOLICITUD DE COTIZACIÓN — MAMA TAVA TRAVEL*',
    '─────────────────────────────',
  ];

  if (state.name)        lines.push(`👤 *Nombre:* ${state.name}`);
  if (state.phone)       lines.push(`📱 *Teléfono:* ${state.phone}`);
  if (state.email)       lines.push(`📧 *Email:* ${state.email}`);
  lines.push('');
  if (state.service)     lines.push(`✅ *Servicio:* ${state.service}`);
  if (state.dates)       lines.push(`📅 *Fechas:* ${state.dates}`);
  if (state.travelers)   lines.push(`👥 *Viajeros:* ${state.travelers}`);
  if (state.destination) lines.push(`📍 *Destino / Experiencia:* ${state.destination}`);
  if (state.budget)      lines.push(`💰 *Presupuesto:* ${state.budget}`);
  lines.push('');
  if (state.preferences) lines.push(`💬 *Preferencias y notas:*\n${state.preferences}`);
  lines.push('');
  lines.push('─────────────────────────────');
  lines.push('_Solicitud generada desde mamatavatravel.com_');

  return lines.join('\n');
}

function openWhatsApp() {
  collectStepData(currentStep);
  const message = buildWhatsAppMessage();
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

// Attach WhatsApp button
const waBtn = document.getElementById('wizard-send-wa');
if (waBtn) {
  waBtn.addEventListener('click', openWhatsApp);
}

/* ============================================================
   EXPOSE NAV FUNCTIONS GLOBALLY
   ============================================================ */
window.wizardNext = nextStep;
window.wizardPrev = prevStep;
window.wizardGoTo = goToStep;
window.openWhatsApp = openWhatsApp;

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  goToStep(1);
});
