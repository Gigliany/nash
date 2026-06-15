const axios = require('axios');

const BASE = `https://graph.facebook.com/v19.0/${process.env.PHONE_NUMBER_ID}/messages`;
const HEADERS = () => ({
  Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
  'Content-Type': 'application/json',
});

async function send(to, body) {
  try {
    await axios.post(BASE, { messaging_product: 'whatsapp', to, ...body }, { headers: HEADERS() });
  } catch (e) {
    console.error('Erro ao enviar mensagem:', e.response?.data || e.message);
  }
}

/* Mensagem de texto simples */
function sendText(to, text) {
  return send(to, { type: 'text', text: { body: text, preview_url: false } });
}

/* Até 3 botões */
function sendButtons(to, text, buttons) {
  return send(to, {
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text },
      action: {
        buttons: buttons.map(b => ({
          type: 'reply',
          reply: { id: b.id, title: b.title.slice(0, 20) },
        })),
      },
    },
  });
}

/* Lista com até 10 itens (para 4+ opções) */
function sendList(to, text, buttonLabel, items) {
  return send(to, {
    type: 'interactive',
    interactive: {
      type: 'list',
      body: { text },
      action: {
        button: buttonLabel,
        sections: [{
          title: 'Opções',
          rows: items.map(i => ({ id: i.id, title: i.title.slice(0, 24), description: i.desc || '' })),
        }],
      },
    },
  });
}

module.exports = { sendText, sendButtons, sendList };
