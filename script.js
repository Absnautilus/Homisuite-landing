// Strings for the handful of UI messages the JS itself generates (everything
// else lives directly in each language's HTML, since this is a build-free
// static site with no templating -- /en/index.html is a full translated
// copy, not a runtime-swapped one). Keyed off <html lang>, read once.
const LANG = document.documentElement.lang === 'en' ? 'en' : 'it';
const STRINGS = {
  it: {
    selectAnOption: 'Seleziona un’opzione.',
    step: (n) => `Passo ${n} di 2`,
    sending: 'Invio in corso…',
    submitDefault: 'Richiedi early access',
    successCreated: 'Richiesta ricevuta. Ti contatteremo presto.',
    successUpdated: 'Richiesta ricevuta. Abbiamo aggiornato i tuoi dati.',
    error: 'Non siamo riusciti a inviare la richiesta. Riprova tra poco.',
  },
  en: {
    selectAnOption: 'Please select an option.',
    step: (n) => `Step ${n} of 2`,
    sending: 'Sending…',
    submitDefault: 'Request early access',
    successCreated: 'Request received. We’ll be in touch soon.',
    successUpdated: 'Request received. We’ve updated your details.',
    error: 'We couldn’t send your request. Please try again shortly.',
  },
}[LANG];

const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuToggle?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  if (open) navLinks.querySelector('a').focus();
});

function closeMenu() {
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}

document.addEventListener('click', event => {
  if (!menuToggle.contains(event.target)) closeMenu();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navLinks.classList.contains('open')) {
    closeMenu();
    menuToggle.focus();
  }
});

// Animate the handoff once, when it enters the viewport.
const route = document.querySelector('.route');
if (route && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    route.classList.add('in-view');
    observer.disconnect();
  }, { threshold: 0.4 });
  observer.observe(route);
}

const ecosystem = document.querySelector('.ecosystem');
const sequence = ecosystem.querySelector('.sequence');
const steps = [...sequence.querySelectorAll('button')];
const screens = ecosystem.querySelectorAll('.device');
const play = ecosystem.querySelector('.play-flow');
let currentStep = 0;
let playback;
function displayMoment(index) {
  currentStep = index;
  ecosystem.dataset.step = index;
  sequence.style.setProperty('--position', (12.5 + index * 25) + '%');
  steps.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(index === i));
    document.getElementById(button.getAttribute('aria-controls')).hidden = index !== i;
  });
  screens.forEach((screen, i) => {
    screen.classList.toggle('active', i === index % screens.length);
    screen.setAttribute('aria-hidden', String(index === steps.length - 1 && i !== 0));
  });
  play.textContent = playback ? play.dataset.stop : index === steps.length - 1 ? play.dataset.again : play.dataset.play;
}
function stopFlow() {
  clearInterval(playback);
  playback = null;
  play.removeAttribute('data-running');
}
steps.forEach((button, i) => button.addEventListener('click', () => {
  stopFlow();
  displayMoment(i);
}));
play.addEventListener('click', () => {
  if (playback) {
    stopFlow();
    displayMoment(currentStep);
    return;
  }
  const booking = ecosystem.querySelector('.booking');
  booking.scrollIntoView({ block: 'start' });
  play.setAttribute('data-running', '');
  playback = setInterval(() => {
    if (currentStep === steps.length - 2) stopFlow();
    displayMoment(currentStep + 1);
  }, 4200);
  displayMoment(currentStep === steps.length - 1 ? 0 : currentStep);
});
ecosystem.classList.add('enhanced');
displayMoment(0);
sequence.hidden = play.hidden = false;

// The request stages remain readable when scripting is unavailable.
document.querySelectorAll('[data-picker]').forEach((group) => {
  const picker = group.querySelector('.picker');
  const buttons = [...picker.querySelectorAll('button')];
  function selectExample(active) {
    for (const button of buttons) {
      const selected = button === active;
      button.setAttribute('aria-pressed', String(selected));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => selectExample(button)));
  // Open on the staff side of the story and keep the preview language
  // consistent across the two housekeeping stages.
  const languages = group.querySelectorAll('[data-locale]');
  const views = group.querySelectorAll('[data-view]');
  languages.forEach(button => button.addEventListener('click', () => {
    const locale = button.dataset.locale;
    languages.forEach(option => option.setAttribute('aria-pressed', String(option.dataset.locale === locale)));
    views.forEach(view => { view.hidden = view.dataset.view !== locale; });
  }));
  group.querySelectorAll('.staff-locale').forEach(control => { control.hidden = false; });
  selectExample(buttons[1]);
  picker.hidden = false;
});

// ---------------------------------------------------------------------------
// Early access form -> homisuite-app's early-access-signup Edge Function
// (a separate repository/deployment; see README's "Form early access").
//
// This is a build-free static site (no Vite/webpack, no package.json) --
// there is no bundler to inject a VITE_-style env var at build time, so the
// endpoint base is a plain constant instead. Replace it per environment
// before deploying; see README for where to find the real value.
// ---------------------------------------------------------------------------

const HOMISUITE_API_BASE_URL = 'https://flyedzqqdrxxtxchoeer.supabase.co/functions/v1';
const EARLY_ACCESS_ENDPOINT = `${HOMISUITE_API_BASE_URL}/early-access-signup`;

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const UTM_STORAGE_KEY = 'homisuite_utm';

// Runs once per script load (effectively once per page view). Only writes
// when the current URL actually carries at least one UTM param, so a later
// page view within the same tab -- e.g. clicking an internal anchor link --
// never wipes out attribution a previous, UTM-carrying URL already
// recorded. sessionStorage, not a cookie: no cross-session tracking, and
// nothing to disclose in a cookie banner for this alone.
function captureUtmParams() {
  const params = new URLSearchParams(window.location.search);
  const found = {};
  let hasAny = false;
  UTM_KEYS.forEach((key) => {
    const value = params.get(key);
    if (value) {
      found[key] = value;
      hasAny = true;
    }
  });
  if (!hasAny) return;
  try {
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(found));
  } catch {
    // Private browsing / storage disabled: the request still works, it
    // just won't carry UTM attribution.
  }
}

function readStoredUtmParams() {
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

captureUtmParams();

const earlyForm = document.querySelector('#earlyForm');

if (earlyForm) {
  const step1 = earlyForm.querySelector('#earlyFormStep1');
  const step2 = earlyForm.querySelector('#earlyFormStep2');
  const nextBtn = earlyForm.querySelector('#earlyFormNext');
  const backBtn = earlyForm.querySelector('#earlyFormBack');
  const submitBtn = earlyForm.querySelector('#earlyFormSubmit');
  const submitLabel = submitBtn.querySelector('.btn-label');
  const submitSpinner = submitBtn.querySelector('.icon-loader-2');
  const messageEl = earlyForm.querySelector('#earlyFormMessage');
  const progressDots = earlyForm.querySelectorAll('[data-step-dot]');
  const progressFill = earlyForm.querySelector('#earlyFormProgressFill');
  const progressLabel = earlyForm.querySelector('#earlyFormProgressLabel');

  const successIcon = '<svg class="icon icon-check-circle-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" pathLength="1" /><path d="m16 9-5.5 5.5L8 12" pathLength="1" /></svg>';
  const errorIcon = '<svg class="icon icon-alert-circle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" pathLength="1" /><line x1="12" x2="12" y1="8" y2="12" pathLength="1" /><line x1="12" x2="12.01" y1="16" y2="16" pathLength="1" /></svg>';

  let isSubmitting = false;
  const customSelectResets = [];

  const initCustomSelect = (select) => {
    const isMultiple = select.multiple;
    const labelSpan = select.parentElement.querySelector(':scope > span');

    const wrapper = document.createElement('div');
    wrapper.className = 'select-field js-enhanced';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = '<span class="select-trigger-text is-placeholder"></span><svg class="icon icon-chevron-down" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>';
    const triggerText = trigger.querySelector('.select-trigger-text');

    if (labelSpan) {
      if (!labelSpan.id) labelSpan.id = `${select.name}-label`;
      trigger.setAttribute('aria-labelledby', labelSpan.id);
    }

    const listbox = document.createElement('ul');
    listbox.className = 'select-listbox';
    listbox.id = select.name + '-options';
    trigger.setAttribute('aria-controls', listbox.id);
    if (labelSpan) listbox.setAttribute('aria-labelledby', labelSpan.id);
    listbox.setAttribute('role', 'listbox');
    if (isMultiple) listbox.setAttribute('aria-multiselectable', 'true');
    listbox.tabIndex = -1;
    listbox.setAttribute('aria-hidden', 'true');

    const placeholderOption = select.querySelector('option[value=""]');
    const placeholderText = placeholderOption ? placeholderOption.textContent : (LANG === 'en' ? 'Select…' : 'Seleziona…');
    triggerText.textContent = placeholderText;

    Array.from(select.options).filter((opt) => opt.value !== '').forEach((opt, i) => {
      const li = document.createElement('li');
      li.id = `${select.name}-option-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.dataset.value = opt.value;
      li.dataset.label = opt.textContent;
      const label = document.createElement('span');
      label.textContent = opt.textContent;
      li.appendChild(label);
      if (isMultiple) {
        li.insertAdjacentHTML('beforeend', '<svg class="icon li-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>');
      }
      listbox.appendChild(li);
    });

    const error = document.createElement('p');
    error.className = 'field-error';
    error.setAttribute('role', 'alert');
    error.hidden = true;

    select.parentElement.insertBefore(wrapper, select);
    wrapper.append(trigger, listbox, select, error);
    select.classList.add('select-native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    const items = () => Array.from(listbox.querySelectorAll('li'));

    const setActiveOption = (li) => {
      items().forEach((el) => el.classList.remove('is-active'));
      if (!li) return;
      li.classList.add('is-active');
      listbox.setAttribute('aria-activedescendant', li.id);
      li.scrollIntoView({ block: 'nearest' });
    };

    const clearInvalid = () => {
      trigger.classList.remove('is-invalid');
      error.hidden = true;
    };

    const markInvalid = () => {
      trigger.classList.add('is-invalid');
      error.textContent = STRINGS.selectAnOption;
      error.hidden = false;
      trigger.focus();
    };
    select.reportCustomInvalidity = markInvalid;

    const setExpanded = (expanded) => {
      trigger.setAttribute('aria-expanded', String(expanded));
      listbox.classList.toggle('is-open', expanded);
      listbox.setAttribute('aria-hidden', String(!expanded));
      if (expanded) {
        const current = items().find((el) => el.getAttribute('aria-selected') === 'true') || items()[0];
        setActiveOption(current);
        listbox.focus();
      }
    };

    const updateMultiTriggerText = () => {
      const selected = items().filter((el) => el.getAttribute('aria-selected') === 'true');
      if (selected.length === 0) {
        triggerText.textContent = placeholderText;
        triggerText.classList.add('is-placeholder');
      } else if (selected.length === 1) {
        triggerText.textContent = selected[0].dataset.label;
        triggerText.classList.remove('is-placeholder');
      } else {
        triggerText.textContent = `${selected.length} ${LANG === "en" ? "selected" : "selezionati"}`;
        triggerText.classList.remove('is-placeholder');
      }
    };

    const selectOption = (li) => {
      items().forEach((el) => el.setAttribute('aria-selected', 'false'));
      li.setAttribute('aria-selected', 'true');
      select.value = li.dataset.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      triggerText.textContent = li.dataset.label;
      triggerText.classList.remove('is-placeholder');
      clearInvalid();
      setExpanded(false);
      trigger.focus();
    };

    const toggleOption = (li) => {
      const nowSelected = li.getAttribute('aria-selected') !== 'true';
      li.setAttribute('aria-selected', String(nowSelected));
      const option = Array.from(select.options).find((opt) => opt.value === li.dataset.value);
      if (option) option.selected = nowSelected;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      updateMultiTriggerText();
      clearInvalid();
    };

    const activateOption = (li) => {
      if (isMultiple) toggleOption(li);
      else selectOption(li);
    };

    trigger.addEventListener('click', () => {
      setExpanded(trigger.getAttribute('aria-expanded') !== 'true');
    });

    listbox.addEventListener('keydown', (event) => {
      const list = items();
      const activeIndex = list.findIndex((el) => el.classList.contains('is-active'));
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveOption(list[Math.min(list.length - 1, activeIndex + 1)]);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveOption(list[Math.max(0, activeIndex - 1)]);
      } else if (event.key === 'Home') {
        event.preventDefault();
        setActiveOption(list[0]);
      } else if (event.key === 'End') {
        event.preventDefault();
        setActiveOption(list[list.length - 1]);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (list[activeIndex]) activateOption(list[activeIndex]);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        setExpanded(false);
        trigger.focus();
      } else if (event.key === 'Tab') {
        setExpanded(false);
      }
    });

    listbox.addEventListener('click', (event) => {
      const li = event.target.closest('li[role="option"]');
      if (li) activateOption(li);
    });

    document.addEventListener('click', (event) => {
      if (!wrapper.contains(event.target)) setExpanded(false);
    });

    customSelectResets.push(() => {
      items().forEach((el) => el.setAttribute('aria-selected', 'false'));
      triggerText.textContent = placeholderText;
      triggerText.classList.add('is-placeholder');
      clearInvalid();
      setExpanded(false);
    });
  };

  earlyForm.querySelectorAll('#earlyFormStep2 select[required]').forEach(initCustomSelect);

  const setMessage = (text, state) => {
    messageEl.innerHTML = text ? `${state === 'success' ? successIcon : state === 'error' ? errorIcon : ''}<span>${text}</span>` : '';
    messageEl.classList.toggle('is-success', state === 'success');
    messageEl.classList.toggle('is-error', state === 'error');
  };

  const goToStep = (stepNumber) => {
    step1.classList.toggle('is-active', stepNumber === 1);
    step2.classList.toggle('is-active', stepNumber === 2);
    progressDots.forEach((dot) => {
      dot.classList.toggle('is-active', Number(dot.dataset.stepDot) <= stepNumber);
    });
    progressFill.style.width = stepNumber === 2 ? '100%' : '0%';
    progressLabel.textContent = STRINGS.step(stepNumber);
    setMessage('');
    const focusTarget = stepNumber === 1 ? step1.querySelector('input') : step2.querySelector('.select-trigger') || step2.querySelector('select');
    focusTarget?.focus();
  };

  nextBtn.addEventListener('click', () => {
    const invalidField = Array.from(step1.querySelectorAll('input')).find((input) => !input.checkValidity());
    if (invalidField) {
      invalidField.reportValidity();
      return;
    }
    goToStep(2);
  });

  backBtn.addEventListener('click', () => goToStep(1));

  const submitEarlyAccess = async (payload) => {
    const response = await fetch(EARLY_ACCESS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body || !body.ok) throw new Error('early_access_request_failed');
    return body;
  };

  earlyForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!step2.classList.contains('is-active')) {
      nextBtn.click();
      return;
    }

    const step2Fields = Array.from(step2.querySelectorAll('select[required]'));
    const firstInvalid = step2Fields.find((field) => !field.checkValidity());
    if (firstInvalid) {
      if (typeof firstInvalid.reportCustomInvalidity === 'function') {
        firstInvalid.reportCustomInvalidity();
      } else {
        firstInvalid.reportValidity();
      }
      return;
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    backBtn.disabled = true;
    submitLabel.textContent = STRINGS.sending;
    submitSpinner.hidden = false;
    setMessage('');

    try {
      const data = new FormData(earlyForm);
      const payload = {
        email: String(data.get('email') || '').trim().toLowerCase(),
        hotel_name: String(data.get('hotel_name') || '').trim(),
        role: String(data.get('role') || ''),
        rooms_range: String(data.get('rooms_range') || ''),
        main_problem: data.getAll('main_problem').map(String),
        marketing_consent: data.get('marketing_consent') === 'on',
        ...readStoredUtmParams(),
        landing_path: window.location.pathname,
        // Honeypot -- a real visitor never sees or reaches this field. Sent
        // as-is; the backend decides what a non-empty value means.
        website: String(data.get('website') || ''),
      };

      const result = await submitEarlyAccess(payload);

      earlyForm.reset();
      customSelectResets.forEach((reset) => reset());
      goToStep(1);
      setMessage(
        result.status === 'updated' ? STRINGS.successUpdated : STRINGS.successCreated,
        'success',
      );
    } catch (error) {
      setMessage(STRINGS.error, 'error');
    } finally {
      isSubmitting = false;
      submitBtn.disabled = false;
      backBtn.disabled = false;
      submitLabel.textContent = STRINGS.submitDefault;
      submitSpinner.hidden = true;
    }
  });
}
