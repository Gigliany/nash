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
    sessions.set(phone, {
      step: 'welcome',
      segment: '', serviceKey: '', urgency: '', extras: [],
      briefing: {},
    });
  }
  return sessions.get(phone);
}

function resetSession(phone) {
  sessions.set(phone, {
    step: 'welcome',
    segment: '', serviceKey: '', urgency: '', extras: [],
    briefing: {},
  });
}

/* ── Roteador principal ── */
async function handleMessage(phone, msgType, msgBody, msgId) {
  const s = getSession(phone);

  /* Reiniciar se usuário digitar oi/menu etc. (exceto durante briefing) */
  if (msgType === 'text' && !s.step.startsWith('briefing')) {
    const t = msgBody.toLowerCase().trim();
    if (['oi', 'olá', 'ola', 'menu', 'reiniciar', 'início', 'inicio'].includes(t)) {
      resetSession(phone);
      return stepWelcome(phone);
    }
  }

  switch (s.step) {
    case 'welcome':              return stepWelcome(phone);
    case 'segment':              return handleSegment(phone, s, msgBody);
    case 'product':              return handleProduct(phone, s, msgBody);
    case 'urgency':              return handleUrgency(phone, s, msgBody);
    case 'extras':               return handleExtras(phone, s, msgBody);
    case 'done':                 return handleConfirm(phone, s, msgBody);

    /* ── Briefing pós-fechamento ── */
    case 'briefing_nome_negocio': return handleBriefingNomeNegocio(phone, s, msgBody);
    case 'briefing_atendimento':  return handleBriefingAtendimento(phone, s, msgBody);
    case 'briefing_publico':      return handleBriefingPublico(phone, s, msgBody);
    case 'briefing_acao':         return handleBriefingAcao(phone, s, msgBody);
    case 'briefing_paginas':      return handleBriefingPaginas(phone, s, msgBody);
    case 'briefing_dispositivo':  return handleBriefingDispositivo(phone, s, msgBody);
    case 'briefing_logo':         return handleBriefingLogo(phone, s, msgBody);
    case 'briefing_referencia':   return handleBriefingReferencia(phone, s, msgBody);
    case 'briefing_sensacao':     return handleBriefingSensacao(phone, s, msgBody);
    case 'briefing_fotos':        return handleBriefingFotos(phone, s, msgBody);
    case 'briefing_textos':       return handleBriefingTextos(phone, s, msgBody);
    case 'briefing_redes':        return handleBriefingRedes(phone, s, msgBody);
    case 'briefing_data':         return handleBriefingData(phone, s, msgBody);
    case 'briefing_manutencao':   return handleBriefingManutencao(phone, s, msgBody);

    case 'briefing_done':
      return sendText(phone, '😊 Se precisar de mais alguma coisa, é só chamar! Até logo 👋');
  }
}

/* ────────────────────────────────────────
   FUNIL DE ORÇAMENTO
──────────────────────────────────────── */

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
      { id: 'prod_svc_site',      title: '🏢 Site institucional',       desc: 'Site profissional para sua empresa' },
      { id: 'prod_svc_landing',   title: '⚡ Landing page de captação', desc: 'Página para captar clientes e leads' },
      { id: 'prod_svc_portfolio', title: '💻 Portfólio / apresentação', desc: 'Página de apresentação profissional' },
    ],
    landing: [
      { id: 'prod_other_site',    title: '🏢 Site institucional',      desc: 'Site completo para o seu negócio' },
      { id: 'prod_other_landing', title: '⚡ Landing page de vendas',  desc: 'Página de alta conversão' },
      { id: 'prod_other_store',   title: '🛒 Loja virtual',            desc: 'Catálogo online com pedidos' },
    ],
  };

  await sendList(phone, 'O que você precisa exatamente?', 'Ver opções', options[s.serviceKey]);
}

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

async function handleExtras(phone, s, reply) {
  const text = reply.trim();

  if (text === '0') {
    s.extras = [];
  } else {
    const nums = text.split(/[,\s]+/).map(n => parseInt(n)).filter(n => n >= 1 && n <= EXTRAS.length);
    if (!nums.length) return sendText(phone, 'Digite os números das opções separados por vírgula, ou *0* para nenhum. 😊');

    const hasMaint  = nums.includes(5);
    const hasDemand = nums.includes(6);
    if (hasMaint && hasDemand) return sendText(phone, '⚠️ Escolha *5* (manutenção mensal) OU *6* (alteração sob demanda), não os dois.');

    s.extras = nums.map(n => EXTRAS[n - 1].key);
  }

  s.step = 'done';
  await sendQuote(phone, s);
}

async function sendQuote(phone, s) {
  const svc       = SERVICES[s.serviceKey] || SERVICES.services;
  const rushFee   = s.urgency === 'urgente' ? 150 : 0;
  const extrasArr = s.extras.map(k => EXTRAS.find(e => e.key === k)).filter(Boolean);
  const extrasSum = extrasArr.filter(e => !e.recurring).reduce((acc, e) => acc + e.price, 0);
  const monthly   = extrasArr.filter(e => e.recurring).reduce((acc, e) => acc + e.price, 0);
  const total     = svc.base + rushFee + extrasSum;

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
  const arielle = process.env.ARIELLE_PHONE;
  if (arielle) {
    await sendText(arielle,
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

async function handleConfirm(phone, s, reply) {
  if (reply === 'confirm_no') {
    resetSession(phone);
    return stepWelcome(phone);
  }

  if (reply === 'confirm_yes') {
    await sendText(phone,
      '🎉 Que ótimo! Fico feliz que tenha gostado!\n\n' +
      'Antes de eu passar seu contato pra Arielle, vou precisar de algumas informações sobre o seu negócio. ' +
      'São perguntas rápidas que vão ajudar a gente a criar algo perfeito pra você! 🚀\n\n' +
      'Vamos lá?'
    );
    s.step = 'briefing_nome_negocio';
    return sendText(phone, '📋 *BRIEFING — Identidade do negócio*\n\n*1/14* — Qual é o nome do seu negócio e o que você oferece?\n_(Ex: Salão da Ana, oferece cortes e coloração)_');
  }

  /* resposta inesperada no step done */
  return sendText(phone, 'Digite *Oi* para recomeçar 😊');
}

/* ────────────────────────────────────────
   BRIEFING PÓS-FECHAMENTO
──────────────────────────────────────── */

async function handleBriefingNomeNegocio(phone, s, reply) {
  if (!reply.trim()) return sendText(phone, 'Por favor, me diga o nome do seu negócio. 😊');
  s.briefing.nomeNegocio = reply.trim();
  s.step = 'briefing_atendimento';

  await sendButtons(phone,
    '*2/14* — Você atende presencialmente, online ou os dois?',
    [
      { id: 'bf_pres',   title: '🏠 Presencialmente' },
      { id: 'bf_online', title: '💻 Online' },
      { id: 'bf_ambos',  title: '🔀 Os dois' },
    ]
  );
}

async function handleBriefingAtendimento(phone, s, reply) {
  const map = { bf_pres: 'Presencialmente', bf_online: 'Online', bf_ambos: 'Os dois' };
  if (!map[reply]) return sendText(phone, 'Por favor, escolha uma das opções. 👆');
  s.briefing.atendimento = map[reply];
  s.step = 'briefing_publico';
  await sendText(phone, '*3/14* — Quem é seu cliente ideal? _(público-alvo)_\n_(Ex: famílias, jovens, empresas, mulheres 30-45 anos...)_');
}

async function handleBriefingPublico(phone, s, reply) {
  if (!reply.trim()) return sendText(phone, 'Me conta um pouco sobre seu público-alvo. 😊');
  s.briefing.publico = reply.trim();
  s.step = 'briefing_acao';
  await sendText(phone,
    '📋 *BRIEFING — Objetivo do site*\n\n' +
    '*4/14* — O que você quer que o cliente faça ao entrar no site?\n_(Ex: ligar, mandar mensagem, fazer pedido, agendar, comprar...)_'
  );
}

async function handleBriefingAcao(phone, s, reply) {
  if (!reply.trim()) return sendText(phone, 'Me conta qual ação você quer que o cliente faça. 😊');
  s.briefing.acaoPrincipal = reply.trim();
  s.step = 'briefing_paginas';
  await sendText(phone, '*5/14* — Quais páginas ou seções você acha que precisa?\n_(Ex: cardápio, sobre nós, contato, galeria, depoimentos...)_');
}

async function handleBriefingPaginas(phone, s, reply) {
  if (!reply.trim()) return sendText(phone, 'Me conta quais páginas você imagina para o site. 😊');
  s.briefing.paginas = reply.trim();
  s.step = 'briefing_dispositivo';

  await sendButtons(phone,
    '*6/14* — Seus clientes acessam mais pelo celular ou computador?',
    [
      { id: 'bf_cel',    title: '📱 Celular' },
      { id: 'bf_pc',     title: '💻 Computador' },
      { id: 'bf_igual',  title: '⚖️ Os dois igualmente' },
    ]
  );
}

async function handleBriefingDispositivo(phone, s, reply) {
  const map = { bf_cel: 'Celular', bf_pc: 'Computador', bf_igual: 'Os dois igualmente' };
  if (!map[reply]) return sendText(phone, 'Por favor, escolha uma das opções. 👆');
  s.briefing.dispositivo = map[reply];
  s.step = 'briefing_logo';

  await sendButtons(phone,
    '📋 *BRIEFING — Visual e referências*\n\n*7/14* — Você já tem cores, logo ou identidade visual definida?',
    [
      { id: 'bf_logo_sim',  title: '✅ Sim, tenho' },
      { id: 'bf_logo_part', title: '🔶 Tenho parcialmente' },
      { id: 'bf_logo_nao',  title: '❌ Não tenho ainda' },
    ]
  );
}

async function handleBriefingLogo(phone, s, reply) {
  const map = {
    bf_logo_sim:  'Sim, tem logo e identidade visual',
    bf_logo_part: 'Tem parcialmente',
    bf_logo_nao:  'Não tem ainda',
  };
  if (!map[reply]) return sendText(phone, 'Por favor, escolha uma das opções. 👆');
  s.briefing.temLogo = map[reply];

  if (reply === 'bf_logo_sim' || reply === 'bf_logo_part') {
    await sendText(phone, '📎 Ótimo! Pode mandar os arquivos (logo, cores, fontes) aqui no WhatsApp mesmo a qualquer momento.');
  }

  s.step = 'briefing_referencia';
  await sendText(phone, '*8/14* — Tem algum site que você gosta e usa como referência?\n_(Pode ser de qualquer segmento. Se não tiver, responda "não")_');
}

async function handleBriefingReferencia(phone, s, reply) {
  if (!reply.trim()) return sendText(phone, 'Me manda o link ou descreve o site. Se não tiver, responde "não". 😊');
  s.briefing.referencia = reply.trim();
  s.step = 'briefing_sensacao';

  await sendList(phone,
    '*9/14* — Que "sensação" você quer passar com o site?',
    'Ver opções',
    [
      { id: 'bf_sof', title: '💎 Sofisticado / Premium',    desc: 'Elegante, exclusivo, high-end' },
      { id: 'bf_mod', title: '🚀 Moderno / Tecnológico',    desc: 'Limpo, inovador, minimalista' },
      { id: 'bf_des', title: '😄 Descontraído / Divertido', desc: 'Colorido, jovem, animado' },
      { id: 'bf_aco', title: '🤗 Aconchegante / Humano',    desc: 'Caloroso, próximo, pessoal' },
    ]
  );
}

async function handleBriefingSensacao(phone, s, reply) {
  const map = {
    bf_sof: 'Sofisticado / Premium',
    bf_mod: 'Moderno / Tecnológico',
    bf_des: 'Descontraído / Divertido',
    bf_aco: 'Aconchegante / Humano',
  };
  if (!map[reply]) return sendText(phone, 'Por favor, escolha uma das opções. 👆');
  s.briefing.sensacao = map[reply];
  s.step = 'briefing_fotos';

  await sendButtons(phone,
    '📋 *BRIEFING — Conteúdo e materiais*\n\n*10/14* — Você tem fotos do negócio, produtos ou serviços?',
    [
      { id: 'bf_foto_sim',   title: '✅ Sim, tenho bastante' },
      { id: 'bf_foto_pouco', title: '🔶 Tenho poucas' },
      { id: 'bf_foto_nao',   title: '❌ Não tenho ainda' },
    ]
  );
}

async function handleBriefingFotos(phone, s, reply) {
  const map = {
    bf_foto_sim:   'Tem bastante',
    bf_foto_pouco: 'Tem poucas',
    bf_foto_nao:   'Não tem, precisa planejar',
  };
  if (!map[reply]) return sendText(phone, 'Por favor, escolha uma das opções. 👆');
  s.briefing.temFotos = map[reply];

  if (reply === 'bf_foto_nao') {
    await sendText(phone, '📸 Tudo bem! A gente vai planejar isso juntos. Posso te indicar um fotógrafo parceiro ou usar banco de imagens profissional.');
  }

  s.step = 'briefing_textos';

  await sendList(phone,
    '*11/14* — Você já tem os textos? (descrição dos serviços, sobre a empresa...)',
    'Ver opções',
    [
      { id: 'bf_txt_sim',   title: '✅ Sim, já tenho tudo',        desc: 'Vou mandar os textos prontos' },
      { id: 'bf_txt_part',  title: '🔶 Tenho algumas ideias',      desc: 'Tenho rascunhos ou tópicos' },
      { id: 'bf_txt_nao',   title: '✍️ Quero que vocês escrevam', desc: 'Prefiro deixar nas mãos de vocês' },
    ]
  );
}

async function handleBriefingTextos(phone, s, reply) {
  const map = {
    bf_txt_sim:  'Tem textos prontos',
    bf_txt_part: 'Tem rascunhos/ideias',
    bf_txt_nao:  'Quer que a Nash escreva',
  };
  if (!map[reply]) return sendText(phone, 'Por favor, escolha uma das opções. 👆');
  s.briefing.temTextos = map[reply];
  s.step = 'briefing_redes';
  await sendText(phone, '*12/14* — Tem redes sociais ativas?\n_(Instagram, Facebook, WhatsApp Business... Me manda os @ ou links)_\nSe não tiver, responde "não".');
}

async function handleBriefingRedes(phone, s, reply) {
  if (!reply.trim()) return sendText(phone, 'Me manda seus @ das redes sociais, ou responde "não". 😊');
  s.briefing.redesSociais = reply.trim();
  s.step = 'briefing_data';

  await sendText(phone,
    '📋 *BRIEFING — Prazo e entrega*\n\n' +
    '*13/14* — Tem alguma data importante que precisa estar no ar?\n_(Ex: abertura do negócio, evento, campanha de natal...)_\nSe não tiver prazo fixo, responde "sem prazo".'
  );
}

async function handleBriefingData(phone, s, reply) {
  if (!reply.trim()) return sendText(phone, 'Me conta se tem alguma data importante, ou responde "sem prazo". 😊');
  s.briefing.dataImportante = reply.trim();
  s.step = 'briefing_manutencao';

  await sendButtons(phone,
    '*14/14* — Depois de pronto, quem vai cuidar do site?',
    [
      { id: 'bf_man_eu',   title: '🙋 Eu mesmo vou atualizar' },
      { id: 'bf_man_vcs',  title: '🤝 Prefiro que vocês gerenciem' },
      { id: 'bf_man_nao',  title: '🤔 Ainda não sei' },
    ]
  );
}

async function handleBriefingManutencao(phone, s, reply) {
  const map = {
    bf_man_eu:  'Vai atualizar sozinho',
    bf_man_vcs: 'Prefere que a Nash gerencie',
    bf_man_nao: 'Ainda não decidiu',
  };
  if (!map[reply]) return sendText(phone, 'Por favor, escolha uma das opções. 👆');
  s.briefing.manutencao = map[reply];
  s.step = 'briefing_done';

  await sendText(phone,
    '✅ *Perfeito! Briefing concluído!*\n\n' +
    'Recebi todas as informações e já vou passar tudo pra Arielle. Ela vai entrar em contato em breve para alinhar os detalhes finais e começar o projeto! 🎉\n\n' +
    'Se quiser mandar logo, arquivos, fotos ou qualquer material extra, pode jogar aqui mesmo no WhatsApp.\n\n' +
    'Até breve! 👋\n— *Ari | Nash Web* 🚀'
  );

  /* Notifica a Arielle com o briefing completo */
  await notifyArielle(phone, s);
}

async function notifyArielle(phone, s) {
  const arielle = process.env.ARIELLE_PHONE;
  if (!arielle) return;

  const b = s.briefing;
  const svc = SERVICES[s.serviceKey] || SERVICES.services;

  await sendText(arielle,
    `📋 *BRIEFING COMPLETO — Nash Bot*\n` +
    `────────────────────\n` +
    `📱 Contato: wa.me/${phone}\n` +
    `💻 Serviço contratado: ${svc.label}\n` +
    `────────────────────\n` +
    `🏪 *Negócio:* ${b.nomeNegocio || '—'}\n` +
    `📍 *Atendimento:* ${b.atendimento || '—'}\n` +
    `👥 *Público-alvo:* ${b.publico || '—'}\n\n` +
    `🎯 *Objetivo:* ${b.acaoPrincipal || '—'}\n` +
    `📄 *Páginas:* ${b.paginas || '—'}\n` +
    `📱 *Dispositivo:* ${b.dispositivo || '—'}\n\n` +
    `🎨 *Tem logo/visual:* ${b.temLogo || '—'}\n` +
    `🔗 *Referência:* ${b.referencia || '—'}\n` +
    `✨ *Sensação:* ${b.sensacao || '—'}\n\n` +
    `📸 *Fotos:* ${b.temFotos || '—'}\n` +
    `✍️ *Textos:* ${b.temTextos || '—'}\n` +
    `📲 *Redes sociais:* ${b.redesSociais || '—'}\n\n` +
    `📅 *Data importante:* ${b.dataImportante || '—'}\n` +
    `🔧 *Manutenção:* ${b.manutencao || '—'}`
  );
}

module.exports = { handleMessage, getSession };
