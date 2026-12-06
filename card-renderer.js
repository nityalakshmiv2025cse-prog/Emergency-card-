// Draws the cards on canvas. The preview and the exported image are the same pixels.

// Only the headings are translated. Please ask a native speaker to check them.
const LABELS = {
  en: { title: 'EMERGENCY MEDICAL ID', name: 'Name', dob: 'Born', blood: 'BLOOD', allergies: 'SEVERE ALLERGIES', conditions: 'Conditions', meds: 'Medicines', contacts: 'Emergency contacts', notes: 'Notes' },
  ta: { title: 'அவசர மருத்துவ அட்டை', name: 'பெயர்', dob: 'பிறந்த தேதி', blood: 'இரத்தம்', allergies: 'கடுமையான ஒவ்வாமை', conditions: 'நோய்கள்', meds: 'மருந்துகள்', contacts: 'அவசர தொடர்புகள்', notes: 'குறிப்புகள்' },
  hi: { title: 'आपातकालीन चिकित्सा कार्ड', name: 'नाम', dob: 'जन्म तिथि', blood: 'रक्त', allergies: 'गंभीर एलर्जी', conditions: 'बीमारियाँ', meds: 'दवाइयाँ', contacts: 'आपातकालीन संपर्क', notes: 'टिप्पणी' },
  es: { title: 'FICHA MÉDICA DE EMERGENCIA', name: 'Nombre', dob: 'Nacimiento', blood: 'SANGRE', allergies: 'ALERGIAS GRAVES', conditions: 'Enfermedades', meds: 'Medicamentos', contacts: 'Contactos de emergencia', notes: 'Notas' },
  fr: { title: 'CARTE MÉDICALE D’URGENCE', name: 'Nom', dob: 'Naissance', blood: 'SANG', allergies: 'ALLERGIES GRAVES', conditions: 'Maladies', meds: 'Médicaments', contacts: 'Contacts d’urgence', notes: 'Remarques' }
};

const FONT = 'system-ui, "Noto Sans", "Noto Sans Tamil", "Noto Sans Devanagari", sans-serif';
const RED = '#b00020';

function label(key, lang) {
  return lang ? `${LABELS.en[key]} / ${LABELS[lang][key]}` : LABELS.en[key];
}

function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${Number(d)} ${months[m - 1]} ${y}`; // "5 Mar 1990" can't be misread abroad
}

// Split text into lines that fit the width. Very long words are broken, never cut off.
function wrap(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const attempt = line ? `${line} ${word}` : word;
    if (ctx.measureText(attempt).width <= width) { line = attempt; continue; }
    if (line) lines.push(line);
    line = '';
    const chars = window.Intl && Intl.Segmenter
      ? Array.from(new Intl.Segmenter().segment(word), s => s.segment)
      : Array.from(word);
    for (const ch of chars) {
      if (line && ctx.measureText(line + ch).width > width) { lines.push(line); line = ''; }
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Try big text first and shrink until it all fits. Returns false if it never fits.
function drawBlocks(ctx, blocks, box, maxSize, minSize) {
  for (let size = maxSize; size >= minSize; size -= 1) {
    const rows = [];
    let height = 0;
    for (const block of blocks) {
      const parts = [
        { text: block.heading, size: size * 0.82, weight: 700, color: block.alert ? RED : '#333' },
        { text: block.body, size: block.alert ? size * 1.15 : size, weight: block.alert ? 800 : 500, color: '#000' }
      ];
      for (const part of parts) {
        ctx.font = `${part.weight} ${part.size}px ${FONT}`;
        // body may hold several entries separated by new lines (used for contacts)
        for (const paragraph of part.text.split('\n')) {
          for (const text of wrap(ctx, paragraph, box.w)) {
            rows.push({ ...part, text, y: height });
            height += part.size * 1.28;
          }
        }
      }
      height += size * 0.45;
    }
    if (height - size * 0.45 <= box.h) {
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      for (const row of rows) {
        ctx.font = `${row.weight} ${row.size}px ${FONT}`;
        ctx.fillStyle = row.color;
        ctx.fillText(row.text, box.x, box.y + row.y);
      }
      return true;
    }
  }
  ctx.font = `700 ${minSize}px ${FONT}`;
  ctx.fillStyle = RED;
  ctx.textBaseline = 'top';
  ctx.fillText('Too much text. Please shorten it.', box.x, box.y);
  return false;
}

function blank(canvas, background) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return ctx;
}

function banner(ctx, y, width, height, lang) {
  ctx.fillStyle = RED;
  ctx.fillRect(0, y, width, height);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = [LABELS.en.title];
  if (lang) lines.push(LABELS[lang].title);
  lines.forEach((text, i) => {
    ctx.font = `800 ${height / (lines.length + 1.1)}px ${FONT}`;
    ctx.fillText(text, width / 2, y + height * (i + 1) / (lines.length + 1), width - 30);
  });
}

function bloodBox(ctx, x, y, w, h, blood, lang) {
  ctx.fillStyle = '#000';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${h * 0.14}px ${FONT}`;
  ctx.fillText(LABELS.en.blood, x + w / 2, y + h * 0.17, w - 12);
  if (lang) ctx.fillText(LABELS[lang].blood, x + w / 2, y + h * 0.34, w - 12);
  const value = !blood ? 'NOT STATED' : blood === 'Unknown' ? 'UNKNOWN' : blood;
  ctx.font = `900 ${h * 0.36}px ${FONT}`;
  ctx.fillText(value, x + w / 2, y + h * 0.69, w - 16);
}

function sections(d) {
  const contacts = [[d.c1name, d.c1phone], [d.c2name, d.c2phone]]
    .filter(c => c[0] || c[1])
    .map(c => c.filter(Boolean).join(': '))
    .join('\n');
  const make = (key, body, alert) => ({ heading: label(key, d.lang), body: body || 'Not listed', alert });
  return {
    name: make('name', d.name),
    dob: make('dob', formatDate(d.dob)),
    allergies: make('allergies', d.allergies.trim(), true),
    conditions: make('conditions', d.conditions.trim()),
    meds: make('meds', d.meds.trim()),
    contacts: make('contacts', contacts),
    notes: d.notes.trim() ? make('notes', d.notes.trim()) : null
  };
}

// Each draw function returns true when everything fitted.
function drawFront(canvas, d) {
  const ctx = blank(canvas, '#fff');
  const s = sections(d);
  banner(ctx, 0, 1011, 112, d.lang);
  bloodBox(ctx, 736, 132, 250, 200, d.blood, d.lang);
  const top = drawBlocks(ctx, [s.name, s.dob], { x: 28, y: 132, w: 685, h: 200 }, 38, 24);
  const bottom = drawBlocks(ctx, [s.allergies], { x: 28, y: 350, w: 955, h: 268 }, 48, 24);
  return top && bottom;
}

function drawBack(canvas, d) {
  const ctx = blank(canvas, '#fff');
  const s = sections(d);
  const blocks = [s.contacts, s.conditions, s.meds, s.notes].filter(Boolean);
  return drawBlocks(ctx, blocks, { x: 28, y: 24, w: 955, h: 590 }, 36, 23);
}

function drawWallpaper(canvas, d) {
  const ctx = blank(canvas, '#fff');
  const s = sections(d);
  // The top is left empty for the phone's clock, the bottom for its shortcut buttons.
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, 1080, 650);
  banner(ctx, 650, 1080, 150, d.lang);
  bloodBox(ctx, 740, 830, 290, 240, d.blood, d.lang);
  const top = drawBlocks(ctx, [s.name, s.dob], { x: 50, y: 830, w: 660, h: 240 }, 44, 26);
  const blocks = [s.allergies, s.contacts, s.conditions, s.meds, s.notes].filter(Boolean);
  const rest = drawBlocks(ctx, blocks, { x: 50, y: 1100, w: 980, h: 960 }, 46, 28);
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 2090, 1080, 250);
  return top && rest;
}
