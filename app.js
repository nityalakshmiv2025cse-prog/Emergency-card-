const $ = id => document.getElementById(id);
const form = $('form');
const STORE = 'emergency-card';
const steps = [...document.querySelectorAll('.steps button')];
const panels = [...form.querySelectorAll('fieldset')];
let step = 0;

function readData() {
  return Object.fromEntries(new FormData(form));
}

function showStep(n) {
  step = Math.max(0, Math.min(panels.length - 1, n));
  panels.forEach((p, i) => p.classList.toggle('active', i === step));
  steps.forEach((b, i) => b.classList.toggle('active', i === step));
  $('back').disabled = step === 0;
  $('next').disabled = step === panels.length - 1;
}

// A simple offline "card check": plain rules, no internet, no AI service.
function findGaps(d) {
  const tips = [];
  if (!d.name.trim()) tips.push('Add your name so people know who they are helping.');
  if (!d.blood) tips.push('Pick a blood type. "Unknown" is better than a guess.');
  if (!d.allergies.trim()) tips.push('List severe allergies, or tap "No known allergies".');
  if (!d.c1phone.trim()) tips.push('Add at least one emergency phone number.');
  for (const phone of [d.c1phone, d.c2phone]) {
    if (!phone.trim()) continue;
    if (phone.replace(/\D/g, '').length < 7) tips.push(`"${phone}" looks too short for a phone number.`);
    else if (!phone.trim().startsWith('+')) tips.push(`Travelling? Add the country code to ${phone} (India is +91).`);
  }
  if (/diabet|epilep|seizure|asthma|heart/i.test(d.conditions) && !d.meds.trim()) {
    tips.push('You listed a condition. Do you take any medicine for it?');
  }
  return tips;
}

function render() {
  const d = readData();
  const fits = [
    drawFront($('front'), d),
    drawBack($('back-card'), d),
    drawWallpaper($('wallpaper'), d)
  ].every(Boolean);

  const tips = findGaps(d);
  if (!fits) tips.unshift('Some text does not fit. Shorten it to enable printing and saving.');

  const helper = $('helper');
  helper.className = tips.length ? '' : 'good';
  helper.textContent = tips.length ? 'A few things to check:' : 'Looks complete. Read it once more for spelling.';
  if (tips.length) {
    const list = document.createElement('ul');
    tips.forEach(t => {
      const item = document.createElement('li');
      item.textContent = t; // textContent keeps typed input from running as HTML
      list.appendChild(item);
    });
    helper.appendChild(list);
  }
  // Never let a card with missing text be exported
  document.querySelectorAll('.export').forEach(b => b.disabled = !fits);
}

function save() {
  try {
    if ($('remember').checked) localStorage.setItem(STORE, JSON.stringify(readData()));
    else localStorage.removeItem(STORE);
  } catch (e) { /* storage blocked: the app still works */ }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (!saved) return;
    for (const [key, value] of Object.entries(saved)) {
      if (form.elements[key]) form.elements[key].value = value;
    }
    $('remember').checked = true;
  } catch (e) { /* ignore unreadable data */ }
}

function download(canvas, filename) {
  canvas.toBlob(blob => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }, 'image/png');
}

function preparePrint() {
  $('print-front').src = $('front').toDataURL('image/png');
  $('print-back').src = $('back-card').toDataURL('image/png');
}

form.addEventListener('input', () => { render(); save(); });
form.addEventListener('submit', e => e.preventDefault());
$('remember').addEventListener('change', save);
$('back').addEventListener('click', () => showStep(step - 1));
$('next').addEventListener('click', () => showStep(step + 1));
steps.forEach(b => b.addEventListener('click', () => showStep(Number(b.dataset.step))));

document.querySelectorAll('.chips button').forEach(chip => {
  chip.addEventListener('click', () => {
    const field = form.elements[chip.parentElement.dataset.target];
    const none = 'No known allergies';
    let items = field.value.split(',').map(s => s.trim()).filter(Boolean);
    if (chip.textContent === none) items = [none];
    else {
      items = items.filter(i => i !== none);
      if (!items.includes(chip.textContent)) items.push(chip.textContent);
    }
    field.value = items.join(', ').slice(0, field.maxLength);
    render();
    save();
  });
});

$('clear').addEventListener('click', () => {
  if (!confirm('Erase all your details from this page and device?')) return;
  form.reset();
  $('remember').checked = false;
  $('print-front').removeAttribute('src');
  $('print-back').removeAttribute('src');
  save();
  render();
  showStep(0);
});

$('print').addEventListener('click', async () => {
  preparePrint();
  await Promise.all([$('print-front').decode(), $('print-back').decode()]);
  window.print();
});
window.addEventListener('beforeprint', preparePrint); // covers Ctrl+P too

$('save-card').addEventListener('click', () => {
  download($('front'), 'emergency-card-front.png');
  download($('back-card'), 'emergency-card-back.png');
});
$('save-wall').addEventListener('click', () => download($('wallpaper'), 'emergency-wallpaper.png'));

load();
showStep(0);
render();
document.fonts.ready.then(render);
