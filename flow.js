const { sendText, sendButtons, sendList } = require('./whatsapp');

/* ── Dados do funil ── */
const SERVICES = {
  food:     { label: 'Site para Restaurante', base: 797 },
  store:    { label: 'Loja Virtual',          base: 997 },
  services: { label: 'Site Institucional',    base: 697 },
  landing:  { label: 'Landing Page',          base: 497 },
};

const EXTRAS = [
  { key: 'copy',        label: 'Copywriting profissional',      price: 150, suffix: '',           recurring: false },
  { key: 'domain',      label: 'Domínio + hospedagem (1 ano)',  price: 120, suffix: '',           recurring: false },
  { key: 'maps',        label: 'Google Maps / iFood',           price: 80,  suffix: '',           recurring: false },
  { key: 'ads',         label: 'Gestão Google Ads',             price: 297, suffix: '/mês',       recurring: true  },
  { key: 'maintenance', label: 'Manutenção mensal',             price: 97,  suffix: '/mês',       recurring: true,  group: 'manut' },
  { key: 'ondemand',    label: 'Alteração sob demanda',         price: 97,  suffix: '/alteração', recurring: false, group: 'manut' },
];

/* ── Estado das conversas (em memória) ── */
const sessions = new Map();

function getSession(phone) {
  if (!sessions.has(phone)) {
    sessions.set(phone, { step: 'welcome', segment: '', serviceKey: '', urgency: '', extras: [] });
  }
  return sessions.get(phone);
}

function resetSession(phone) {
  sessions.set(phone, { step: 'welcome', segment: '', serviceKey: '', urgency: '', extras: [] });
}

/* ── Roteador principal ── */
async function handleMessage(phone, msgType, msgBody, msgId) {
  const s = getSession(phone);

  /* Reiniciar se usuário digitar "oi", "olá" ou "menu" */
  if (msgType === 'text') {
    const t = msgBody.toLowerCase().trim();
    if (['oi', 'olá', 'ola', 'menu', 'reiniciar', 'início', 'inicio'].includes(t)) {
      resetSession(phone);
      return stepWelcome(phone);
    }
  }

  switch (s.step) {
    case 'welcome':   return stepWelcome(phone);
    case 'segment':   return handleSegment(phone, s, msgBody);
    case 'product':   return handleProduct(phone, s, msgBody);
    case 'urgency':   return handleUrgency(phone, s, msgBody);
    case 'extras':    return handleExtras(phone, s, msgBody);
    case 'done':
      return sendText(phone, '😊 Para recomeçar, é só digitar *Oi*!');
  }
}

/* ── Etapa 1: Boas-vindas ── */
async function stepWelcome(phone) {
  const s = getSession(phone);
  s.step = 'segment';

  await sendText(phone,
    '👋 Olá! Sou a *Ari*, assistente virtual da *Nash*.\n\n' +
    'Vou te ajudar a encontrar o site ideal pro seu negócio em 2 minutinhos! 🚀'
  );

  await sendList(phone,
    'Que tipo de negócio você tem?',
    'Ver opções',
    [
      { id: 'seg_food',     title: '🍔 Restaurante / Food',      desc: 'Restaurante, lanchonete, hamburgueria...' },
      { id: 'seg_store',    title: '👗 Loja / E-commerce',       desc: 'Loja física ou virtual, moda, varejo...' },
      { id: 'seg_services', title: '💼 Prestação de Serviços',   desc: 'Freelancer, clínica, escritório...' },
      { id: 'seg_other',    title: '🏷️ Outro segmento',         desc: 'Outro tipo de negócio' },
    ]
  );
}

/* ── Etapa 2: Segmento ── */
async function handleSegment(phone, s, reply) {
  const map = {
    seg_food:     { segment: 'Restaurante/Food',       serviceKey: 'food'     },
    seg_store:    { segment: 'Loja/E-commerce',        serviceKey: 'store'    },
    seg_services: { segment: 'Prestação de Serviços',  serviceKey: 'services' },
    seg_other:    { segment: 'Outro',                  serviceKey: 'landing'  },
  };

  const chosen = map[reply];
  if (!chosen) return sendText(phone, 'Por favor, escolha uma das opções acima. 👆');

  s.segment    = chosen.segment;
  s.serviceKey = chosen.serviceKey;
  s.step       = 'product';

  await sendText(phone, `Ótimo! Agora me conta:`);

  const options = {
    food: [
      { id: 'prod_food_menu',    title: '🗂️ Cardápio + delivery',     desc: 'Cardápio digital com pedido via WhatsApp' },
      { id: 'prod_food_site',    title: '🌐 Site completo',            desc: 'Site com reservas, galeria e cardápio' },
      { id: 'prod_food_landing', title: '⚡ Landing page promoção',    desc: 'Página focada em uma oferta ou promoção' },
    ],
    store: [
      { id: 'prod_store_full',    title: '🛒 Loja virtual completa',   desc: 'Catálogo, pagamento e pedidos online' },
      { id: 'prod_store_catalog', title: '📲 Catálogo + WhatsApp',     desc: 'Catálogo visual com pedido pelo WhatsApp' },
      { id: 'prod_store_landing', title: '⚡ Landing page de oferta',  desc: 'Página focada em converter uma oferta' },
    ],
    services: [
      { id: 'prod_svc_site',     title: '🏢 Site institucional',       desc: 'Site profissional para sua empresa' },
      { id: 'prod_svc_landing',  title: '⚡ Landing page de captação', desc: 'Página para captar clientes e leads' },
      { id: 'prod_svc_portfolio',title: '💻 Portfólio / apresentação', desc: 'Página de apresentação profissional' },
    ],
    landing: [
      { id: 'prod_other_site',    title: '🏢 Site institucional',      desc: 'Site completo para o seu negócio' },
      { id: 'prod_other_landing', title: '⚡ Landing page de vendas',  desc: 'Página de alta conversão' },
      { id: 'prod_other_store',   title: '🛒 Loja virtual',            desc: 'Catálogo online com pedidos' },
    ],
  };

  await sendList(phone, 'O que você precisa exatamente?', 'Ver opções', options[s.serviceKey]);
}

/* ── Etapa 3: Produto ── */
async function handleProduct(phone, s, reply) {
  const serviceMap = {
    prod_food_menu:     'food',     prod_food_site:     'services', prod_food_landing:   'landing',
    prod_store_full:    'store',    prod_store_catalog: 'services', prod_store_landing:  'landing',
    prod_svc_site:      'services', prod_svc_landing:   'landing',  prod_svc_portfolio:  'services',
    prod_other_site:    'services', prod_other_landing: 'landing',  prod_other_store:    'store',
  };

  if (!serviceMap[reply]) return sendText(phone, 'Por favor, escolha uma das opções. 👆');

  s.serviceKey = serviceMap[reply];
  s.step       = 'urgency';

  await sendButtons(phone,
    '⏰ Quando você precisa do site pronto?',
    [
      { id: 'urg_now',    title: '⚡ Urgente' },
      { id: 'urg_month',  title: '📅 Próximo mês' },
      { id: 'urg_search', title: '🔍 Pesquisando' },
    ]
  );
}

/* ── Etapa 4: Urgência ── */
async function handleUrgency(phone, s, reply) {
  const map = {
    urg_now:    'urgente',
    urg_month:  'próximo mês',
    urg_search: 'pesquisando',
  };

  if (!map[reply]) return sendText(phone, 'Por favor, escolha uma das opções. 👆');

  s.urgency = map[reply];
  s.step    = 'extras';
  s.extras  = [];

  await sendText(phone,
    '🎯 *Quase lá!* Quer incluir algum serviço extra?\n\n' +
    EXTRAS.map((e, i) => `*${i + 1}* — ${e.label} _(+R$${e.price}${e.suffix})_`).join('\n') +
    '\n\n*0* — Nenhum extra\n\n' +
    '👉 Responda com os *números separados por vírgula*\n' +
    'Exemplo: _1,3_ ou _0_ para pular\n\n' +
    '⚠️ Escolha *5* (mensal) OU *6* (sob demanda), não os dois.'
  );
}

/* ── Etapa 5: Extras ── */
async function handleExtras(phone, s, reply) {
  const text = reply.trim();

  if (text === '0') {
    s.extras = [];
  } else {
    const nums = text.split(/[,\s]+/).map(n => parseInt(n)).filter(n => n >= 1 && n <= EXTRAS.length);
    if (!nums.length) return sendText(phone, 'Digite os números das opções separados por vírgula, ou *0* para nenhum. 😊');

    /* exclusividade manutenção x demanda */
    const hasMaint  = nums.includes(5);
    const hasDemand = nums.includes(6);
    if (hasMaint && hasDemand) return sendText(phone, '⚠️ Escolha *5* (manutenção mensal) OU *6* (alteração sob demanda), não os dois.');

    s.extras = nums.map(n => EXTRAS[n - 1].key);
  }

  s.step = 'done';
  await sendQuote(phone, s);
}

/* ── Etapa 6: Orçamento ── */
async function sendQuote(phone, s) {
  const svc       = SERVICES[s.serviceKey] || SERVICES.services;
  const rushFee   = s.urgency === 'urgente' ? 150 : 0;
  const extrasArr = s.extras.map(k => EXTRAS.find(e => e.key === k)).filter(Boolean);
  const extrasSum = extrasArr.filter(e => !e.recurring).reduce((acc, e) => acc + e.price, 0);
  const monthly   = extrasArr.filter(e => e.recurring).reduce((acc, e) => acc + e.price, 0);
  const total     = svc.base + rushFee + extrasSum;

  /* linha de cada item */
  const lines = [
    `  • ${svc.label}: *R$ ${svc.base}*`,
    rushFee  ? `  • Urgência (7 dias): *+R$ ${rushFee}*` : null,
    ...extrasArr.map(e => `  • ${e.label}: *+R$ ${e.price}${e.suffix}*`),
  ].filter(Boolean).join('\n');

  const monthlyLine = monthly ? `\n  📅 Recorrente: *+R$ ${monthly}/mês*` : '';

  const urgencyNote = s.urgency === 'urgente'
    ? '⚡ Só tenho *2 vagas* abertas esta semana!'
    : s.urgency === 'pesquisando'
    ? '😊 Sem pressão! Mas garanto que vai se surpreender com o valor.'
    : '📅 Perfeito! Planejamos tudo para essa data.';

  await sendText(phone,
    `📋 *PRÉ-ORÇAMENTO NASH*\n` +
    `────────────────────\n` +
    `${lines}${monthlyLine}\n` +
    `────────────────────\n` +
    `💰 *Estimativa total: R$ ${total}*${monthly ? ` + R$ ${monthly}/mês` : ''}\n\n` +
    `_* Valor estimado. Orçamento exato gratuito e sem compromisso._\n\n` +
    `${urgencyNote}`
  );

  /* Notifica a Arielle com o resumo do lead */
  const { sendText: st } = require('./whatsapp');
  const arielle = process.env.ARIELLE_PHONE;
  if (arielle) {
    await st(arielle,
      `🔔 *NOVO LEAD — Nash Bot*\n\n` +
      `📱 Contato: wa.me/${phone}\n` +
      `🏪 Negócio: ${s.segment}\n` +
      `💻 Serviço: ${svc.label}\n` +
      `⏰ Prazo: ${s.urgency}\n` +
      (extrasArr.length ? `➕ Extras: ${extrasArr.map(e => e.label).join(', ')}\n` : '') +
      `💰 Estimativa: R$ ${total}${monthly ? ` + R$ ${monthly}/mês` : ''}`
    );
  }

  await sendButtons(phone,
    '✅ Quer confirmar e falar diretamente com a Arielle agora?',
    [
      { id: 'confirm_yes', title: '✅ Sim, quero fechar!' },
      { id: 'confirm_no',  title: '🔄 Recomeçar' },
    ]
  );
}

/* ── Handler pós-orçamento ── */
async function handleDone(phone, reply) {
  if (reply === 'confirm_yes') {
    await sendText(phone,
      '🎉 Ótimo! A Arielle já recebeu seu interesse e vai entrar em contato em breve.\n\n' +
      'Ou se preferir, chame diretamente:\n👉 wa.me/5541985278808'
    );
  } else if (reply === 'confirm_no') {
    resetSession(phone);
    return stepWelcome(phone);
  }
}

module.exports = { handleMessage, handleDone, getSession };
