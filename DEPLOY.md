# Nash Bot — Deploy no Railway

## 1. Criar conta no Railway
Acesse railway.app e entre com GitHub.

## 2. Criar repositório no GitHub
```bash
cd nash-bot
git init
git add .
git commit -m "feat: nash whatsapp bot"
git remote add origin https://github.com/Gigliany/nash-bot.git
git push -u origin main
```

## 3. Deploy no Railway
1. New Project → Deploy from GitHub repo → selecione `nash-bot`
2. Railway detecta Node.js automaticamente
3. Vá em **Variables** e adicione:

| Variável | Valor |
|---|---|
| `WHATSAPP_TOKEN` | Token permanente do app Meta |
| `PHONE_NUMBER_ID` | ID do número no Meta |
| `VERIFY_TOKEN` | `nash_webhook_2026` |
| `ARIELLE_PHONE` | `5541985278808` |

4. Copie a URL gerada pelo Railway (ex: `https://nash-bot.up.railway.app`)

## 4. Configurar App na Meta

### Criar o App
1. Acesse developers.facebook.com → **Meus Apps** → **Criar App**
2. Tipo: **Business** → nome: `Nash Bot`
3. Adicionar produto: **WhatsApp**

### Configurar Webhook
1. WhatsApp → Configuração → Webhook
2. URL: `https://nash-bot.up.railway.app/webhook`
3. Token de verificação: `nash_webhook_2026`
4. Campos a assinar: `messages`
5. Clique em **Verificar e salvar**

### Obter credenciais
- **Token de acesso temporário** (para testes) ou gere um permanente via System User
- **Phone Number ID** aparece na página de configuração do WhatsApp

## 5. Conectar número novo
1. No painel Meta → WhatsApp → Números de telefone → Adicionar número
2. Siga o processo de verificação via SMS ou ligação
3. O número estará pronto para receber mensagens

## 6. Testar
Envie "oi" para o número novo. O bot responde automaticamente!

## Fluxo do bot
```
Usuário envia "oi"
  → Boas-vindas + Lista de segmentos
  → Escolhe segmento → Lista de produtos
  → Escolhe produto → Botões de urgência
  → Escolhe urgência → Lista de extras (números)
  → Digita extras → Orçamento calculado
  → Arielle recebe notificação com resumo do lead
```
