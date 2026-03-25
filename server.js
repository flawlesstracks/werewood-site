require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const LEADS_FILE = path.join(__dirname, 'data', 'leads.json');

// Configure .env with Gmail credentials to activate email alerts
// Gmail: enable 2FA → generate App Password → use here
// Guide: myaccount.google.com/apppasswords
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const PARTIAL_ORDER = [
  'nav', 'hero', 'ticker', 'stats', 'problem', 'products',
  'product-ui', 'testimonials', 'how-it-works', 'industries',
  'quote-band', 'comparison', 'cta', 'footer'
];

const HTML_HEAD = `<!DOCTYPE html>
<html class="light" lang="en">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Werewood | Context Intelligence for Tax Professionals</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,400&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<script id="tailwind-config">
tailwind.config = {
  darkMode:"class",
  theme:{extend:{
    colors:{
      "void":"#080A06","bark":"#1A1F14","forest":"#3D5229","lichen":"#8AAB5C",
      "moonlit":"#C4D9A0","amber":"#D4851A","amber-lt":"#F0A830",
      "surface":"#f9faf7","on-primary":"#ffffff","background":"#f9faf7",
      "on-background":"#191c1b","primary":"#273b14","on-secondary":"#ffffff",
      "outline":"#75786d","on-surface":"#191c1b","surface-container":"#edeeeb",
      "on-primary-container":"#C4D9A0","inverse-surface":"#1A1F14",
      "on-surface-variant":"#44483e","secondary":"#4a6720","primary-container":"#3d5229",
      "tertiary":"#8AAB5C","secondary-container":"#c8ec95","on-secondary-container":"#1a3300",
      "surface-container-low":"#f3f4f1","surface-container-highest":"#e2e3e0",
      "outline-variant":"#c5c8bb","inverse-on-surface":"#f0f1ee",
      "tertiary-fixed-dim":"#D4851A","tertiary-fixed":"#F0A830","on-tertiary-fixed":"#1A0A00",
    },
    fontFamily:{"headline":["Playfair Display","serif"],"body":["Crimson Pro","serif"],"label":["Space Mono","monospace"]},
    borderRadius:{"DEFAULT":"0.125rem","lg":"0.25rem","xl":"0.5rem","full":"0.75rem"},
    animation:{'scroll':'scroll 40s linear infinite'},
    keyframes:{scroll:{'0%':{transform:'translateX(0)'},'100%':{transform:'translateX(-50%)'}}}
  }}
}
</script>
<link rel="stylesheet" href="/css/styles.css"/>
</head>
<body class="bg-surface text-on-surface antialiased">
`;

const HTML_TAIL = `
<script src="/js/main.js"></script>
</body>
</html>`;

// --- API Routes ---

app.post('/api/leads', async (req, res) => {
  const { name, email, firmName, industry } = req.body;

  if (!name || !email || !firmName || !industry) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const lead = {
    id: Date.now().toString(),
    name,
    email,
    firmName,
    industry,
    submittedAt: new Date().toISOString(),
    source: 'werewood-site'
  };

  let leads = [];
  try {
    leads = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf-8'));
  } catch (err) {
    leads = [];
  }
  leads.push(lead);
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.NOTIFY_EMAIL,
      subject: `🌲 New Werewood Lead — ${name} · ${industry}`,
      text: `New early access application received.\n\nName: ${name}\nEmail: ${email}\nFirm: ${firmName}\nIndustry: ${industry}\nTime: ${lead.submittedAt}\n\nTotal leads: ${leads.length}`
    });
  } catch (err) {
    console.error('Email notification failed:', err.message);
  }

  res.json({ success: true, message: 'Application received.' });
});

// --- Page Routes ---

app.get('/', (req, res) => {
  const partialsDir = path.join(__dirname, 'views', 'partials');
  let body = '';
  for (const name of PARTIAL_ORDER) {
    const filePath = path.join(partialsDir, `${name}.html`);
    try {
      body += fs.readFileSync(filePath, 'utf-8') + '\n';
    } catch (err) {
      console.error(`Missing partial: ${name}.html`);
    }
  }
  res.send(HTML_HEAD + body + HTML_TAIL);
});

// Ensure data directory and leads file exist at startup
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
const leadsFile = path.join(dataDir, 'leads.json');
if (!fs.existsSync(leadsFile)) fs.writeFileSync(leadsFile, '[]');

app.listen(PORT, () => {
  console.log(`Werewood site running at http://localhost:${PORT}`);
});
