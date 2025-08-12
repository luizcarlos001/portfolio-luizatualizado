// script.js
document.addEventListener('DOMContentLoaded', () => {
  /* ===== Animate on scroll (uma vez só) ===== */
  const animated = document.querySelectorAll('[data-animate]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('animate');
          obs.unobserve(e.target); // não fica piscando
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
    animated.forEach(el => io.observe(el));
  } else {
    animated.forEach(el => el.classList.add('animate'));
  }

  /* ===== Navbar sombra (throttled + passive) ===== */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    let ticking = false;
    const apply = () => { navbar.classList.toggle('scrolled', window.scrollY > 8); ticking = false; };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(apply); ticking = true; }
    }, { passive: true });
    apply();
  }

  /* ===== Título "digitando" (caret via CSS ::after) ===== */
  const title = document.getElementById('contact-title');
  if (title) {
    const full = (title.dataset.fulltext || title.textContent || '').trim();
    title.textContent = '';
    let i = 0;
    const speed = 55;
    (function type(){
      if (i <= full.length) {
        title.textContent = full.slice(0, i++);
        setTimeout(type, speed);
      }
    })();
  }

  /* ===== Copiar e-mail (com fallback) ===== */
  const copyBtn = document.getElementById('copyMail');
  if (copyBtn) {
    const email = 'luizcgjunior2018@gmail.com';
    const label = copyBtn.querySelector('span');
    copyBtn.addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(email); ok = true; }
      catch {
        const ta = document.createElement('textarea');
        ta.value = email; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch {}
        document.body.removeChild(ta);
      }
      if (label) {
        label.textContent = ok ? ' Copiado!' : ' Copiar e-mail';
        setTimeout(() => (label.textContent = ' Copiar e-mail'), 1400);
      }
    });
  }

  /* ===== Formulário -> mailto ===== */
  const form = document.getElementById('contactForm');
  if (form) {
    const statusEl = document.getElementById('formStatus');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const email = (data.get('email') || '').toString().trim();
      const subject = (data.get('subject') || 'Contato via Portfólio').toString().trim();
      const msg = (data.get('message') || '').toString().trim();

      const body = [
        `Olá, sou ${name}.`,
        `Meu e-mail: ${email}`,
        '',
        msg
      ].join('\n');

      const href = `mailto:luizcgjunior2018@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (statusEl) { statusEl.textContent = 'Abrindo seu e-mail…'; setTimeout(() => (statusEl.textContent = ''), 2200); }
      window.location.href = href;
    });
  }

  /* ===== Link do Figma seguro (se usar .open-figma) ===== */
  document.querySelectorAll('.open-figma[data-figma]').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const url = a.getAttribute('data-figma');
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    });
  });
});

/* ===== Formulário -> envia via FormSubmit (AJAX, sem recarregar) ===== */
const form = document.getElementById('contactForm');
if (form) {
  const statusEl = document.getElementById('formStatus');
  const endpoint = 'https://formsubmit.co/ajax/luizcgjunior2018@gmail.com';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    // subject padrão se estiver vazio
    if (!data.get('subject')) data.set('subject', 'Contato via Portfólio');

    try {
      if (statusEl) statusEl.textContent = 'Enviando...';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: data
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Falha no envio');
      }

      if (statusEl) statusEl.textContent = 'Mensagem enviada! Obrigado 🙌';
      form.reset();
      setTimeout(() => { if (statusEl) statusEl.textContent = ''; }, 3000);
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Erro ao enviar. Tente novamente.';
      console.error(err);
      setTimeout(() => { if (statusEl) statusEl.textContent = ''; }, 3000);
    }
  });
}

// ano automático no footer
const y = document.getElementById('year');
if (y) y.textContent = new Date().getFullYear();
