require('dotenv').config();
const express = require('express');
const { handleMessage, handleDone, getSession } = require('./flow');

const app  = express();
app.use(express.json());

/* ── Verificação do webhook (Meta exige) ── */
app.get('/webhook', (req, res) => {
  const mode      = req.query['hub.mode'];
  const token     = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
    console.log('✅ Webhook verificado pela Meta');
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

/* ── Receber mensagens do WhatsApp ── */
app.post('/webhook', async (req, res) => {
  res.sendStatus(200); // responde rápido para a Meta não reenviar

  try {
    const entry   = req.body?.entry?.[0];
    const changes = entry?.changes?.[0]?.value;
    const message = changes?.messages?.[0];
    if (!message) return;

    const phone   = message.from;
    const msgType = message.type;
    const session = getSession(phone);

    /* extrai o conteúdo dependendo do tipo */
    let reply = '';
    if (msgType === 'text') {
      reply = message.text?.body || '';
    } else if (msgType === 'interactive') {
      const itype = message.interactive?.type;
      if (itype === 'button_reply') {
        reply = message.interactive.button_reply?.id || '';
      } else if (itype === 'list_reply') {
        reply = message.interactive.list_reply?.id || '';
      }
    }

    console.log(`📩 [${phone}] step:${session.step} | reply:"${reply}"`);

    /* redireciona para o handler correto */
    if (session.step === 'done' && (reply === 'confirm_yes' || reply === 'confirm_no')) {
      await handleDone(phone, reply);
    } else {
      await handleMessage(phone, msgType, reply, message.id);
    }

  } catch (err) {
    console.error('Erro no webhook:', err);
  }
});

/* ── Health check ── */
app.get('/', (_, res) => res.send('Nash Bot 🚀 online'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Nash Bot rodando na porta ${PORT}`));
