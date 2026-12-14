/* ============================================================
   DigitalSynergy — main.js
   Geen externe bibliotheken. Alles is vanilla JavaScript.
   ============================================================ */

/* ------------------------------------------------------------
   1. INSTELLINGEN — pas alleen dit blok aan
   ------------------------------------------------------------ */

/* Waar moet het formulier naartoe?
   Laat leeg ('') om de e-mailknop te gebruiken: dan opent het
   e-mailprogramma van de bezoeker met het bericht al ingevuld.

   Formspree:  https://formspree.io/f/JOUWCODE
   Web3Forms:  https://api.web3forms.com/submit
               (zet dan ook je access key in het veld hieronder)  */
const FORM_ENDPOINT = 'https://api.web3forms.com/submit';

/* Alleen nodig voor Web3Forms. Laat leeg voor Formspree.
   Maak een gratis key op web3forms.com en plak hem hier tussen de
   aanhalingstekens. Zonder key komt er geen bericht aan. */
const WEB3FORMS_ACCESS_KEY = '3ae598aa-d2a5-4866-8908-e35f3d39a96f';

/* E-mailadres voor de fallback (mailto). */
const CONTACT_EMAIL = 'digitalsynergybe@gmail.com';

/* ------------------------------------------------------------
   2. Hulpjes
   ------------------------------------------------------------ */

document.documentElement.classList.add('js');

const header = document.querySelector('.site-header');
const navToggle = document.getElementById('nav-toggle');
const navPanel = document.getElementById('primary-nav');

/* ------------------------------------------------------------
   3. Mobiel menu
   ------------------------------------------------------------ */

function setMenu(open) {
  if (!header || !navToggle) return;
  header.classList.toggle('nav-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
}

if (header && navToggle && navPanel) {
  navToggle.addEventListener('click', () => {
    setMenu(!header.classList.contains('nav-open'));
  });

  /* Menu sluiten na een klik op een link. */
  navPanel.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });

  /* Escape sluit het menu. */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('nav-open')) {
      setMenu(false);
      navToggle.focus();
    }
  });

  /* Klik buiten het menu sluit het menu. */
  document.addEventListener('click', (event) => {
    if (!header.classList.contains('nav-open')) return;
    if (header.contains(event.target)) return;
    setMenu(false);
  });

  /* Bij een breed scherm is het menu altijd zichtbaar. */
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900) setMenu(false);
  });
}

/* ------------------------------------------------------------
   4. Header-rand bij scrollen
   ------------------------------------------------------------ */

if (header) {
  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

/* ------------------------------------------------------------
   5. Actieve link in de navigatie
   ------------------------------------------------------------ */

const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && sections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const isActive = link.getAttribute('href') === '#' + entry.target.id;
          if (isActive) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );
  sections.forEach((section) => sectionObserver.observe(section));
}

/* ------------------------------------------------------------
   6. Zacht verschijnen bij scrollen
   ------------------------------------------------------------ */

const revealItems = document.querySelectorAll('.reveal');

if (!('IntersectionObserver' in window) || !revealItems.length) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealItems.forEach((item) => revealObserver.observe(item));
}

/* ------------------------------------------------------------
   7. Contactformulier
   ------------------------------------------------------------ */

const form = document.getElementById('contact-form');
const statusBox = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

function showStatus(message, type) {
  if (!statusBox) return;
  statusBox.textContent = message;
  statusBox.classList.remove('is-success', 'is-error');
  if (type) statusBox.classList.add(type);
}

function buildMailtoLink(data) {
  const subject = data.onderwerp || 'Bericht via de website';
  const body = [
    'Naam: ' + data.naam,
    'E-mail: ' + data.email,
    'Onderwerp: ' + data.onderwerp,
    '',
    data.bericht,
  ].join('\r\n');

  return (
    'mailto:' + CONTACT_EMAIL +
    '?subject=' + encodeURIComponent('[Website] ' + subject) +
    '&body=' + encodeURIComponent(body)
  );
}

if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      showStatus('Vul de verplichte velden in en vink de privacyverklaring aan.', 'is-error');
      return;
    }

    /* hCaptcha moet aangevinkt zijn voor we versturen. */
    const captchaBox = form.querySelector('.h-captcha');
    const captchaField = form.querySelector('[name="h-captcha-response"]');
    if (captchaBox && (!captchaField || !captchaField.value)) {
      showStatus('Vink eerst het vakje "Ik ben geen robot" aan.', 'is-error');
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());

    /* Geen endpoint ingesteld: open het e-mailprogramma. */
    if (!FORM_ENDPOINT) {
      window.location.href = buildMailtoLink(data);
      showStatus(
        'Je e-mailprogramma opent met je bericht. Verstuur het daar. Lukt dat niet? ' +
          'Mail ons rechtstreeks op ' + CONTACT_EMAIL + '.',
        'is-success'
      );
      return;
    }

    /* Endpoint ingesteld: verstuur in de achtergrond. */
    const payload = new FormData(form);
    if (WEB3FORMS_ACCESS_KEY) payload.append('access_key', WEB3FORMS_ACCESS_KEY);

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.textContent = 'Even geduld…';
    }
    showStatus('Je bericht wordt verstuurd…', '');

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: payload,
        headers: { Accept: 'application/json' },
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Verzenden mislukt');
      }

      form.reset();

      /* Het hCaptcha-vakje klaarzetten voor een volgend bericht. */
      if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') {
        window.hcaptcha.reset();
      }

      showStatus('Bedankt! Je bericht is verstuurd. Je krijgt meestal binnen twee werkdagen een antwoord.', 'is-success');
    } catch (error) {
      showStatus(
        'Versturen lukte niet. Probeer het opnieuw of mail ons op ' + CONTACT_EMAIL + '.',
        'is-error'
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.textContent = 'Verstuur bericht';
      }
    }
  });
}
