require('dotenv').config();
const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3001;
app.use(cors()); app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const transport = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD }
});
transport.verify(e => e ? console.error('❌', e.message) : console.log('✅ Mailer OK — NEXUS Gamers'));

function row(l,v,c='#c8d0ff'){return `<tr><td style="padding:5px 0;font-size:11px;color:#555;text-transform:uppercase;width:35%">${l}</td><td style="padding:5px 0;font-size:13px;color:${c};font-weight:500">${v||'—'}</td></tr>`;}

function template(player) {
  const rows = [
    row('Usuario', player.username, '#00f5ff'),
    row('Email', player.email),
    row('Plataforma', player.platform),
    row('Género', player.genre),
    row('Avatar', player.avatar),
    row('Registrado', new Date().toLocaleString('es-AR'))
  ].join('');
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;background:#111;font-family:'Courier New',monospace">
<table width="100%" style="padding:40px 0"><tr><td align="center">
<table width="540" style="background:#03030f;border:1px solid #00f5ff33;border-radius:4px;overflow:hidden">
<tr><td style="background:linear-gradient(90deg,#7b2fff,#00f5ff,#ff2d78);height:3px"></td></tr>
<tr><td style="padding:28px 28px 8px">
  <div style="font-size:10px;letter-spacing:3px;color:#4a5080">NEXUS // REGISTRO</div>
  <div style="font-family:Arial;font-size:28px;font-weight:900;letter-spacing:4px;color:#00f5ff;margin:8px 0">¡BIENVENIDO, ${player.avatar}!</div>
  <div style="font-size:18px;color:#c8d0ff;margin-bottom:4px">${player.username}</div>
</td></tr>
<tr><td style="padding:0 28px 24px">
  <table width="100%" style="background:rgba(0,245,255,.03);border:1px solid rgba(0,245,255,.1);padding:16px;border-collapse:collapse">${rows}</table>
</td></tr>
<tr><td style="padding:0 28px 20px;text-align:center;font-size:11px;color:#4a5080">Tu cuenta NEXUS fue creada exitosamente.</td></tr>
<tr><td style="background:linear-gradient(90deg,#7b2fff,#00f5ff,#ff2d78);height:1px"></td></tr>
</table></td></tr></table></body></html>`;
}

app.post('/api/send-email', async (req, res) => {
  const { player } = req.body;
  if (!player) return res.status(400).json({ error: 'Faltan datos' });
  const html = template(player);
  try {
    await transport.sendMail({ from: `"NEXUS Platform" <${process.env.GMAIL_USER}>`, to: player.email, subject: `🎮 ¡Bienvenido a NEXUS, ${player.username}!`, html });
    await transport.sendMail({ from: `"NEXUS Platform" <${process.env.GMAIL_USER}>`, to: process.env.ADMIN_EMAIL || process.env.GMAIL_USER, subject: `[ADMIN] Nuevo jugador: ${player.username}`, html });
    console.log(`✉️  Email enviado → ${player.email}`);
    res.json({ ok: true });
  } catch(e) { console.error(e.message); res.status(500).json({ error: e.message }); }
});

app.get('/health', (_, res) => res.json({ ok: true, project: 'NEXUS Gamers', port: PORT }));
app.listen(PORT, () => console.log(`\n🚀 NEXUS Gamers → http://localhost:${PORT}\n`));
