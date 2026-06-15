/* =============================================
   NASH — script.js
   Animações, interações e comportamentos
   ============================================= */

'use strict';

/* ===== HEADER: scroll behavior ===== */
(function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run on load
})();


/* ===== MOBILE MENU ===== */
(function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const nav    = document.getElementById('nav');
  if (!toggle || !nav) return;

  const openMenu = () => {
    toggle.classList.add('is-open');
    nav.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    toggle.setAttribute('aria-expanded', 'true');
  };

  const closeMenu = () => {
    toggle.classList.remove('is-open');
    nav.classList.remove('is-open');
    document.body.style.overflow = '';
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    if (nav.classList.contains('is-open')) closeMenu();
    else openMenu();
  });

  // Close on nav link click
  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
})();


/* ===== SCROLL ANIMATIONS (IntersectionObserver) ===== */
(function initAnimations() {
  const elements = document.querySelectorAll('[data-animate]');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // Animate only once
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  elements.forEach(el => observer.observe(el));
})();


/* ===== SMOOTH SCROLL for anchor links ===== */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const headerH = document.getElementById('header')?.offsetHeight || 70;
      const targetY = target.getBoundingClientRect().top + window.scrollY - headerH;

      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });
})();


/* ===== ACTIVE NAV LINK on scroll ===== */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const onScroll = () => {
    const scrollY = window.scrollY + 120;

    let currentId = '';
    sections.forEach(section => {
      if (section.offsetTop <= scrollY) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


/* ===== PORTFOLIO: hover glow effect ===== */
(function initPortfolioHover() {
  const cards = document.querySelectorAll('.portfolio-card');

  cards.forEach(card => {
    const thumb = card.querySelector('.portfolio-thumb');
    if (!thumb) return;

    const color = getComputedStyle(thumb).getPropertyValue('--card-color').trim();

    card.addEventListener('mouseenter', () => {
      if (color) {
        thumb.style.background = `radial-gradient(circle at 50% 50%, ${hexToRgba(color, 0.2)} 0%, var(--blue-card) 70%)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      thumb.style.background = '';
    });
  });

  // Helper: convert hex to rgba
  function hexToRgba(hex, alpha) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return hex;
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
})();


/* ===== TYPING EFFECT for hero title (optional, subtle) ===== */
(function initHeroEntrance() {
  const heroContent = document.querySelector('.hero-content');
  if (!heroContent) return;

  // Trigger hero animation slightly after page load
  setTimeout(() => {
    heroContent.classList.add('is-visible');
  }, 200);

  const heroVisual = document.querySelector('.hero-visual');
  if (heroVisual) {
    setTimeout(() => {
      heroVisual.classList.add('is-visible');
    }, 450);
  }
})();


/* ===== WHATSAPP BUTTON: show tooltip on first visit ===== */
(function initWhatsappTooltip() {
  const waBtn = document.querySelector('.whatsapp-float');
  const tooltip = document.querySelector('.whatsapp-tooltip');
  if (!waBtn || !tooltip) return;

  // Show tooltip briefly after 3 seconds
  setTimeout(() => {
    tooltip.style.opacity = '1';
    setTimeout(() => {
      if (!waBtn.matches(':hover')) {
        tooltip.style.opacity = '';
      }
    }, 3000);
  }, 3000);
})();


/* ===== PARTICLE-LIKE MOUSE GLOW on hero (subtle) ===== */
(function initHeroMouseEffect() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  hero.addEventListener('mousemove', (e) => {
    const rect  = hero.getBoundingClientRect();
    const x     = ((e.clientX - rect.left) / rect.width  * 100).toFixed(2);
    const y     = ((e.clientY - rect.top)  / rect.height * 100).toFixed(2);

    hero.style.setProperty('--mouse-x', `${x}%`);
    hero.style.setProperty('--mouse-y', `${y}%`);
  });
})();


/* ===== COUNTER ANIMATION (for future use) ===== */
// Reusable counter utility — plug in when you add stats section
function animateCounter(el, target, duration = 1500) {
  let start = 0;
  const step = target / (duration / 16);

  const update = () => {
    start += step;
    el.textContent = Math.min(Math.floor(start), target);
    if (start < target) requestAnimationFrame(update);
    else el.textContent = target;
  };

  requestAnimationFrame(update);
}


/* ===== CONTACT FORM ===== */
(function initContactForm() {
  const form    = document.getElementById('form-nash');
  const success = document.getElementById('form-sucesso');
  if (!form || !success) return;

  // Phone mask
  const telInput = document.getElementById('fn-tel');
  if (telInput) {
    telInput.addEventListener('input', function () {
      let v = this.value.replace(/\D/g, '').slice(0, 11);
      if (v.length <= 10) {
        this.value = v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '');
      } else {
        this.value = v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '');
      }
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const nome    = document.getElementById('fn-nome')?.value.trim();
    const fone    = document.getElementById('fn-tel')?.value.trim();
    const email   = document.getElementById('fn-email')?.value.trim();
    const servico = document.getElementById('fn-servico')?.value;
    const msg     = document.getElementById('fn-msg')?.value.trim();
    const honey   = form.querySelector('[name="_gotcha"]');

    // Validação
    if (!nome || !fone || !servico) {
      const firstEmpty = !nome
        ? document.getElementById('fn-nome')
        : !fone
          ? document.getElementById('fn-tel')
          : document.getElementById('fn-servico');
      firstEmpty?.focus();
      firstEmpty?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Honeypot anti-spam
    if (honey && honey.value) return;

    // GTM event
    if (window.dataLayer) {
      window.dataLayer.push({ event: 'form_lead', servico: servico });
    }

    // Build WhatsApp message
    const texto =
      'Olá Arielle! 👋 Vim pelo site da Nash e gostaria de um orçamento.\n\n' +
      '📋 *Dados de contato:*\n' +
      '• Nome: ' + nome + '\n' +
      '• WhatsApp: ' + fone + '\n' +
      (email ? '• E-mail: ' + email + '\n' : '') +
      '• Serviço: ' + servico + '\n' +
      (msg ? '\n💬 *Sobre o negócio:*\n' + msg : '');

    const waURL = 'https://wa.me/5541985278808?text=' + encodeURIComponent(texto);

    // Show success state
    form.style.display = 'none';
    success.style.display = 'block';
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Open WhatsApp then redirect to /obrigado
    setTimeout(function () {
      window.open(waURL, '_blank');
      setTimeout(function () {
        window.location.href = '/obrigado.html';
      }, 900);
    }, 1100);
  });
})();


/* ===== LOG: init complete ===== */


/* =============================================
   NASH CHAT WIDGET — Script de Conversão
   Fluxo: Boas-vindas → Segmento → Produto → Urgência → Extras → Orçamento → Fechamento
   ============================================= */
(function initNashChat() {

  /* ---------- dados do funil ---------- */
  const PHONE = '5541985278808';

  const SERVICES = {
    food:       { label: 'Site para Restaurante',          base: 797,  product: 'site para restaurantes' },
    store:      { label: 'Loja Virtual',                   base: 997,  product: 'loja virtual com catálogo' },
    services:   { label: 'Site Institucional',             base: 697,  product: 'site institucional' },
    landing:    { label: 'Landing Page',                   base: 497,  product: 'landing page de vendas' },
    automation: { label: 'Chatbot & Automação WhatsApp',   base: 597,  product: 'chatbot de vendas no WhatsApp' },
  };

  const EXTRAS = [
    { key: 'automation',  label: '🤖 Automação de vendas WhatsApp',     price: 597, recurring: false, group: null },
    { key: 'copy',        label: '📝 Copywriting profissional',         price: 150, recurring: false, group: null },
    { key: 'domain',      label: '🌐 Domínio + hospedagem (1 ano)',     price: 120, recurring: false, group: null },
    { key: 'maps',        label: '🗺️ Integração Google Maps / iFood',  price: 80,  recurring: false, group: null },
    { key: 'ads',         label: '📊 Gestão Google Ads',               price: 297, recurring: true,  group: null },
    { key: 'maintenance', label: '🔧 Manutenção mensal',               price: 97,  recurring: true,  group: 'manut' },
    { key: 'ondemand',    label: '🔄 Alteração sob demanda',           price: 97,  recurring: false, note: 'por alteração', group: 'manut' },
  ];

  /* estado da conversa */
  const state = { segment: '', serviceKey: '', urgency: '', extras: [] };

  /* ---------- helpers de DOM ---------- */
  const win    = document.getElementById('nc-window');
  const msgs   = document.getElementById('nc-messages');
  const opts   = document.getElementById('nc-options');
  const toggle = document.getElementById('nc-toggle');
  const badge  = document.getElementById('nc-badge');
  const close  = document.getElementById('nc-close');
  const iconChat  = toggle.querySelector('.nc-icon-chat');
  const iconClose = toggle.querySelector('.nc-icon-close');

  if (!win) return;

  function openChat() {
    win.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    document.getElementById('nash-chat').setAttribute('aria-hidden', 'false');
    iconChat.style.display  = 'none';
    iconClose.style.display = '';
    badge.classList.add('hidden');
  }

  function closeChat() {
    win.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.getElementById('nash-chat').setAttribute('aria-hidden', 'true');
    iconChat.style.display  = '';
    iconClose.style.display = 'none';
  }

  toggle.addEventListener('click', () => win.classList.contains('open') ? closeChat() : openChat());
  close.addEventListener('click', closeChat);

  /* ---------- engine de mensagens ---------- */
  function clearOptions() { opts.innerHTML = ''; }

  function addBubble(html, who, delay) {
    return new Promise(resolve => {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = `nc-bubble ${who}`;
        el.innerHTML = html;
        msgs.appendChild(el);
        msgs.scrollTop = msgs.scrollHeight;
        resolve();
      }, delay || 0);
    });
  }

  function showTyping(ms) {
    return new Promise(resolve => {
      const el = document.createElement('div');
      el.className = 'nc-typing';
      el.innerHTML = '<span></span><span></span><span></span>';
      msgs.appendChild(el);
      msgs.scrollTop = msgs.scrollHeight;
      setTimeout(() => { el.remove(); resolve(); }, ms);
    });
  }

  function addOption(label, onClick, cls) {
    const btn = document.createElement('button');
    btn.className = `nc-opt-btn ${cls || ''}`;
    btn.innerHTML = label;
    btn.addEventListener('click', () => {
      clearOptions();
      addBubble(label.replace(/<[^>]+>/g, ''), 'user');
      setTimeout(onClick, 400);
    });
    opts.appendChild(btn);
  }

  /* ---------- etapas do funil ---------- */

  function stepWelcome() {
    clearOptions();
    showTyping(900).then(() => {
      addBubble('Olá! 👋 Sou a <strong>Ari</strong>, assistente da Nash.', 'bot');
      return showTyping(1100);
    }).then(() => {
      addBubble('Vou te ajudar a encontrar o <span class="nc-highlight">site ideal</span> pro seu negócio em 2 minutinhos! 🚀', 'bot');
      addOption('Quero meu site! 🚀', stepSegment, '');
      addOption('Só estou olhando', stepJustLooking, 'secondary');
    });
  }

  function stepJustLooking() {
    showTyping(600).then(() => {
      addBubble('Sem problema! 😊 Se tiver qualquer dúvida, é só chamar. A Arielle responde rapidinho no WhatsApp.', 'bot');
      addOption('Ok, entendi!', () => closeChat(), 'secondary');
      addOption('Afinal, quero ver opções 👀', stepSegment, '');
    });
  }

  function stepSegment() {
    showTyping(800).then(() => {
      addBubble('Que tipo de negócio você tem?', 'bot');
      addOption('🍔 Restaurante / Food',          () => { state.segment = 'Restaurante/Food';        state.serviceKey = 'food';     stepProduct(); });
      addOption('👗 Loja / E-commerce',           () => { state.segment = 'Loja/E-commerce';         state.serviceKey = 'store';    stepProduct(); });
      addOption('💼 Prestação de Serviços',       () => { state.segment = 'Prestação de Serviços';   state.serviceKey = 'services'; stepProduct(); });
      addOption('🏷️ Outro segmento',             () => { state.segment = 'Outro';                   state.serviceKey = 'landing';  stepProduct(); });
    });
  }

  function stepProduct() {
    showTyping(700).then(() => {
      addBubble('Ótimo! O que você precisa exatamente?', 'bot');

      if (state.serviceKey === 'food') {
        addOption('🗂️ Cardápio digital + delivery',         () => { state.serviceKey = 'food';       stepUrgency(); });
        addOption('🌐 Site completo com reservas',          () => { state.serviceKey = 'services';   stepUrgency(); });
        addOption('🤖 Chatbot de vendas no WhatsApp',       () => { state.serviceKey = 'automation'; stepUrgency(); });
      } else if (state.serviceKey === 'store') {
        addOption('🛒 Loja virtual com catálogo completo',  () => { state.serviceKey = 'store';      stepUrgency(); });
        addOption('⚡ Landing page de oferta',              () => { state.serviceKey = 'landing';    stepUrgency(); });
        addOption('🤖 Chatbot de vendas no WhatsApp',       () => { state.serviceKey = 'automation'; stepUrgency(); });
      } else if (state.serviceKey === 'services') {
        addOption('🏢 Site institucional profissional',     () => { state.serviceKey = 'services';   stepUrgency(); });
        addOption('⚡ Landing page para captar clientes',   () => { state.serviceKey = 'landing';    stepUrgency(); });
        addOption('🤖 Chatbot de vendas no WhatsApp',       () => { state.serviceKey = 'automation'; stepUrgency(); });
      } else {
        addOption('🏢 Site institucional',                  () => { state.serviceKey = 'services';   stepUrgency(); });
        addOption('⚡ Landing page de vendas',              () => { state.serviceKey = 'landing';    stepUrgency(); });
        addOption('🤖 Chatbot de vendas no WhatsApp',       () => { state.serviceKey = 'automation'; stepUrgency(); });
      }
    });
  }

  function stepUrgency() {
    showTyping(600).then(() => {
      addBubble('Quando você precisa do site pronto?', 'bot');
      addOption('⚡ Urgente — o quanto antes!',  () => { state.urgency = 'urgente';     stepExtras(); });
      addOption('📅 No próximo mês',            () => { state.urgency = 'próximo mês'; stepExtras(); });
      addOption('🔍 Ainda estou pesquisando',   () => { state.urgency = 'pesquisando'; stepExtras(); });
    });
  }

  function stepExtras() {
    state.extras = [];

    showTyping(700).then(() => {
      addBubble('Quase lá! 🎯 Quer incluir algum serviço extra? <em>(pode marcar mais de um)</em>', 'bot');

      clearOptions();

      /* container de extras com toggle */
      const grid = document.createElement('div');
      grid.className = 'nc-extras-grid';

      EXTRAS.forEach(ex => {
        const btn = document.createElement('button');
        btn.className = 'nc-extra-btn';
        btn.dataset.key = ex.key;
        const suffix = ex.note ? `/${ex.note}` : ex.recurring ? '/mês' : '';
        btn.innerHTML =
          `<span class="nc-extra-label">${ex.label}</span>` +
          `<span class="nc-extra-price">+R$${ex.price}${suffix}</span>`;

        btn.addEventListener('click', () => {
          const active = btn.classList.toggle('active');
          if (active) {
            /* se tem grupo, desativa os outros do mesmo grupo */
            if (ex.group) {
              grid.querySelectorAll('.nc-extra-btn').forEach(other => {
                const otherKey = other.dataset.key;
                const otherEx  = EXTRAS.find(e => e.key === otherKey);
                if (other !== btn && otherEx && otherEx.group === ex.group) {
                  other.classList.remove('active');
                  state.extras = state.extras.filter(k => k !== otherKey);
                }
              });
            }
            state.extras.push(ex.key);
          } else {
            state.extras = state.extras.filter(k => k !== ex.key);
          }
        });

        grid.appendChild(btn);
      });

      opts.appendChild(grid);

      const confirm = document.createElement('button');
      confirm.className = 'nc-opt-btn primary';
      confirm.style.marginTop = '6px';
      confirm.textContent = 'Ver meu orçamento →';
      confirm.addEventListener('click', () => {
        const labels = state.extras.length
          ? state.extras.map(k => EXTRAS.find(e => e.key === k).label.replace(/^\S+\s/, '')).join(', ')
          : 'Nenhum extra';
        clearOptions();
        addBubble(state.extras.length ? `✅ Extras: ${labels}` : 'Sem extras por enquanto', 'user');
        setTimeout(stepClose, 400);
      });
      opts.appendChild(confirm);

      const skip = document.createElement('button');
      skip.className = 'nc-opt-btn secondary';
      skip.textContent = 'Pular, só quero o essencial';
      skip.addEventListener('click', () => {
        state.extras = [];
        clearOptions();
        addBubble('Sem extras por enquanto', 'user');
        setTimeout(stepClose, 400);
      });
      opts.appendChild(skip);
    });
  }

  function stepClose() {
    const svc       = SERVICES[state.serviceKey] || SERVICES.services;
    const rushFee   = state.urgency === 'urgente' ? 150 : 0;
    const extrasArr = state.extras.map(k => EXTRAS.find(e => e.key === k)).filter(Boolean);
    const extrasSum = extrasArr.filter(e => !e.recurring && !e.note).reduce((s, e) => s + e.price, 0);
    const monthly   = extrasArr.filter(e => e.recurring).reduce((s, e) => s + e.price, 0);
    const total     = svc.base + rushFee + extrasSum;

    /* monta linhas do card */
    const rows = [
      { label: svc.label, value: `R$ ${svc.base}`, bold: false },
      ...(rushFee ? [{ label: '⚡ Urgência (entrega 7 dias)', value: `+ R$ ${rushFee}`, bold: false }] : []),
      ...extrasArr.filter(e => !e.recurring && !e.note).map(e => ({ label: e.label.replace(/^\S+\s/, ''), value: `+ R$ ${e.price}`, bold: false })),
      ...extrasArr.filter(e => e.note).map(e => ({ label: e.label.replace(/^\S+\s/, ''), value: `+ R$ ${e.price}/${e.note}`, bold: false })),
      ...extrasArr.filter(e => e.recurring).map(e => ({ label: e.label.replace(/^\S+\s/, ''), value: `+ R$ ${e.price}/mês`, bold: false })),
    ];

    const rowsHtml = rows.map(r =>
      `<div class="nc-quote-row">
        <span>${r.label}</span>
        <span>${r.value}</span>
      </div>`
    ).join('');

    const monthlyHtml = monthly
      ? `<div class="nc-quote-monthly">+ R$ ${monthly}/mês (recorrente)</div>`
      : '';

    const waExtras = extrasArr.length
      ? `\n➕ Extras: ${extrasArr.map(e => e.label.replace(/^\S+\s/, '')).join(', ')}`
      : '';
    const waText = encodeURIComponent(
      `Olá Arielle! 👋 Vim pelo chat da Nash com meu pré-orçamento:\n\n` +
      `🏪 Negócio: ${state.segment}\n` +
      `💻 Serviço: ${svc.label}\n` +
      `⏰ Prazo: ${state.urgency}${waExtras}\n` +
      `💰 Estimativa: R$ ${total}${monthly ? ` + R$ ${monthly}/mês` : ''}\n\n` +
      `Pode confirmar o orçamento?`
    );

    showTyping(900).then(() => {
      addBubble('Calculei tudo para você! Aqui está seu pré-orçamento 👇', 'bot');

      /* card de orçamento */
      const card = document.createElement('div');
      card.className = 'nc-quote-card';
      card.innerHTML = `
        <div class="nc-quote-header">📋 Pré-Orçamento Nash</div>
        <div class="nc-quote-rows">${rowsHtml}</div>
        <div class="nc-quote-divider"></div>
        <div class="nc-quote-total">
          <span>Estimativa total</span>
          <span class="nc-quote-total-value">R$ ${total}</span>
        </div>
        ${monthlyHtml}
        <div class="nc-quote-note">* Valor estimado. Orçamento exato gratuito e sem compromisso.</div>
      `;
      msgs.appendChild(card);
      msgs.scrollTop = msgs.scrollHeight;

      return showTyping(800);
    }).then(() => {
      const urgencyMsg = state.urgency === 'urgente'
        ? '⚡ Só tenho <strong>2 vagas</strong> abertas esta semana. Confirme agora para garantir!'
        : state.urgency === 'pesquisando'
        ? '😊 Sem pressão! Mas esse valor pode mudar. Garanta sua vaga enquanto há disponibilidade.'
        : '📅 Perfeito! Vamos planejar juntas para essa data.';

      addBubble(urgencyMsg, 'bot');

      const cta = document.createElement('button');
      cta.className = 'nc-opt-btn primary';
      cta.innerHTML = '💬 Confirmar orçamento no WhatsApp';
      cta.addEventListener('click', () => {
        window.open(`https://wa.me/${PHONE}?text=${waText}`, '_blank');
      });
      opts.appendChild(cta);

      const restart = document.createElement('button');
      restart.className = 'nc-opt-btn secondary';
      restart.textContent = 'Recomeçar conversa';
      restart.addEventListener('click', () => {
        clearOptions();
        msgs.innerHTML = '';
        Object.assign(state, { segment: '', serviceKey: '', urgency: '', extras: [] });
        stepWelcome();
      });
      opts.appendChild(restart);
    });
  }

  /* ---------- inicialização ---------- */
  stepWelcome();

  /* auto-open após 10s se o visitante ainda não abriu */
  setTimeout(() => {
    if (!win.classList.contains('open')) openChat();
  }, 10000);

})();
console.log('%cNash 🚀 — Site carregado com sucesso!', 'color:#4DD9C0; font-weight:bold; font-size:14px;');
