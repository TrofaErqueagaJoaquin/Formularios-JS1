require('dotenv').config();
const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3002;
app.use(cors()); app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const transport = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD }
});
transport.verify(e => e ? console.error('❌', e.message) : console.log('✅ Mailer OK — TITAN Gear'));

function row(l,v,c='#e8e0d0'){return `<tr><td style="padding:5px 0;font-size:11px;color:#555;text-transform:uppercase;width:35%">${l}</td><td style="padding:5px 0;font-size:13px;color:${c};font-weight:500">${v||'—'}</td></tr>`;}

function template(item) {
  const rows = [
    row('Producto', item.nombre, '#ffb300'),
    row('Categoría', item.categoria),
    row('Marca', item.marca),
    row('Precio', '$' + parseInt(item.precio).toLocaleString('es-AR') + ' ARS', '#ffb300'),
    row('Stock', item.stock + ' unidades'),
    row('Peso', item.peso + ' kg'),
    row('Condición', item.condicion),
    row('Garantía', item.garantia + ' meses'),
    row('Rating', '⭐'.repeat(parseInt(item.rating||0))),
    row('Método', item.metodo),
    row('Fecha', item.fecha),
    row('Descripción', item.descripcion)
  ].join('');
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;background:#111;font-family:'Courier New',monospace">
<table width="100%" style="padding:40px 0"><tr><td align="center">
<table width="540" style="background:#080808;border:1px solid #ffb30033;border-radius:4px;overflow:hidden">
<tr><td style="background:linear-gradient(90deg,#e63000,#ffb300);height:3px"></td></tr>
<tr><td style="padding:28px 28px 8px">
  <div style="font-size:10px;letter-spacing:3px;color:#5a5045">TITAN GEAR // INVENTARIO</div>
  <div style="font-family:Arial;font-size:26px;font-weight:900;letter-spacing:3px;color:#ffb300;margin:8px 0">NUEVO ÍTEM AGREGADO</div>
</td></tr>
<tr><td style="padding:0 28px 24px">
  <table width="100%" style="background:rgba(255,179,0,.03);border:1px solid rgba(255,179,0,.1);padding:16px;border-collapse:collapse">${rows}</table>
</td></tr>
<tr><td style="padding:0 28px 20px;text-align:center;font-size:11px;color:#5a5045">El catálogo TITAN GEAR fue actualizado.</td></tr>
<tr><td style="background:linear-gradient(90deg,#e63000,#ffb300);height:1px"></td></tr>
</table></td></tr></table></body></html>`;
}

app.post('/api/send-email', async (req, res) => {
  const { item } = req.body;
  if (!item) return res.status(400).json({ error: 'Faltan datos' });
  const html = template(item);
  try {
    await transport.sendMail({ from: `"TITAN GEAR" <${process.env.GMAIL_USER}>`, to: process.env.ADMIN_EMAIL || process.env.GMAIL_USER, subject: `🏋️ Nuevo ítem: ${item.nombre}`, html });
    console.log(`✉️  Notificación enviada → admin`);
    res.json({ ok: true });
  } catch(e) { console.error(e.message); res.status(500).json({ error: e.message }); }
});

app.get('/health', (_, res) => res.json({ ok: true, project: 'TITAN Gear', port: PORT }));
app.listen(PORT, () => console.log(`\n🚀 TITAN Gear → http://localhost:${PORT}\n`));
