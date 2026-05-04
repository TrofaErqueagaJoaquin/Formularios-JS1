require('dotenv').config();
const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3003;
app.use(cors()); app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const transport = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD }
});
transport.verify(e => e ? console.error('❌', e.message) : console.log('✅ Mailer OK — ARCHIVO DB'));

function row(l,v,c='#d4e8f0'){return `<tr><td style="padding:5px 0;font-size:11px;color:#555;text-transform:uppercase;width:38%">${l}</td><td style="padding:5px 0;font-size:13px;color:${c};font-weight:500">${v||'—'}</td></tr>`;}

function template(p) {
  const rows = [
    row('Nombre completo', `${p.nombre} ${p.apellido}`, '#00c9a7'),
    row('DNI', p.documento),
    row('Edad', p.edad + ' años'),
    row('Fecha de nac.', p.nacimiento),
    row('Sexo', p.sexo),
    row('Estado civil', p.estadoCivil),
    row('Nacionalidad', p.nacionalidad),
    row('Teléfono', p.telefono),
    row('Email', p.mail),
    row('Hijos', p.tieneHijos === 'Si' ? `Sí — ${p.cantHijos}` : 'No'),
    row('Fecha registro', p.fechaRegistro)
  ].join('');
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;background:#111;font-family:'Courier New',monospace">
<table width="100%" style="padding:40px 0"><tr><td align="center">
<table width="540" style="background:#0a1118;border:1px solid #00c9a733;border-radius:4px;overflow:hidden">
<tr><td style="background:linear-gradient(90deg,#00c9a7,#4361ee);height:3px"></td></tr>
<tr><td style="padding:28px 28px 8px">
  <div style="font-size:10px;letter-spacing:3px;color:#3d5468">ARCHIVO DB // CONFIRMACIÓN</div>
  <div style="font-family:Arial;font-size:26px;font-weight:900;letter-spacing:3px;color:#00c9a7;margin:8px 0">REGISTRO GUARDADO</div>
  <div style="font-size:18px;color:#d4e8f0">${p.nombre} ${p.apellido}</div>
</td></tr>
<tr><td style="padding:0 28px 24px">
  <table width="100%" style="background:rgba(0,201,167,.03);border:1px solid rgba(0,201,167,.1);padding:16px;border-collapse:collapse">${rows}</table>
</td></tr>
<tr><td style="padding:0 28px 20px;text-align:center;font-size:11px;color:#3d5468">Los datos fueron almacenados correctamente.</td></tr>
<tr><td style="background:linear-gradient(90deg,#00c9a7,#4361ee);height:1px"></td></tr>
</table></td></tr></table></body></html>`;
}

app.post('/api/send-email', async (req, res) => {
  const { person } = req.body;
  if (!person) return res.status(400).json({ error: 'Faltan datos' });
  const html = template(person);
  try {
    if (person.mail) {
      await transport.sendMail({ from: `"ARCHIVO DB" <${process.env.GMAIL_USER}>`, to: person.mail, subject: `✅ Tu registro fue guardado — ARCHIVO DB`, html });
    }
    await transport.sendMail({ from: `"ARCHIVO DB" <${process.env.GMAIL_USER}>`, to: process.env.ADMIN_EMAIL || process.env.GMAIL_USER, subject: `[ADMIN] Nuevo registro: ${person.nombre} ${person.apellido}`, html });
    console.log(`✉️  Emails enviados → ${person.mail} + admin`);
    res.json({ ok: true });
  } catch(e) { console.error(e.message); res.status(500).json({ error: e.message }); }
});

app.get('/health', (_, res) => res.json({ ok: true, project: 'ARCHIVO DB', port: PORT }));
app.listen(PORT, () => console.log(`\n🚀 ARCHIVO DB → http://localhost:${PORT}\n`));
