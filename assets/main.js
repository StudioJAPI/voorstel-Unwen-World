{
const $ = id => document.getElementById(id);
const all = (s, r = document) => [...r.querySelectorAll(s)];
const nl = n => n.toLocaleString('nl-NL');

/* Opening: Woo kijkt de bezoeker na */
const svg = $('woo'), pupils = all('.pupil');
const smal = matchMedia('(max-width:860px)');
const kader = () => svg.setAttribute('viewBox', smal.matches ? '690 0 982 941' : '0 0 1672 941');
kader(); smal.addEventListener('change', kader);
addEventListener('pointermove', e => {
  if (scrollY > innerHeight) return;
  const m = svg.getScreenCTM(); if (!m) return;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  for (const c of pupils) {
    const x = +c.dataset.x, y = +c.dataset.y, dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 160);
    c.setAttribute('cx', x + dx / d * 28 * f); c.setAttribute('cy', y + dy / d * 34 * f);
  }
}, {passive: true});

/* Het lege stripvakje. Lijnen staan in verhoudingen, zodat ze meeschalen. */
const doek = $('doek'), ctx = doek.getContext('2d');
let lijnen = [], kleur = '#191814', bezig = null;
const teken = () => {
  const w = doek.clientWidth, h = doek.clientHeight, r = devicePixelRatio || 1;
  if (doek.width !== Math.round(w * r)) { doek.width = Math.round(w * r); doek.height = Math.round(h * r); }
  ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, w, h);
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(5, w / 85);
  for (const l of lijnen) {
    ctx.strokeStyle = l.k; ctx.beginPath();
    l.p.forEach(([x, y], i) => i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h));
    if (l.p.length === 1) ctx.lineTo(l.p[0][0] * w + .1, l.p[0][1] * h);
    ctx.stroke();
  }
  $('hint').hidden = lijnen.length > 0; $('hint').style.display = lijnen.length ? 'none' : '';
};
const punt = e => { const b = doek.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
doek.addEventListener('pointerdown', e => { doek.setPointerCapture(e.pointerId); bezig = {k: kleur, p: [punt(e)]}; lijnen.push(bezig); teken(); });
doek.addEventListener('pointermove', e => { if (bezig) { bezig.p.push(punt(e)); teken(); } });
for (const t of ['pointerup', 'pointercancel']) doek.addEventListener(t, () => bezig = null);
new ResizeObserver(teken).observe(doek);
const kleuren = all('.kleur', $('verf'));
kleuren.forEach(b => b.onclick = () => { kleur = b.dataset.k; kleuren.forEach(x => x.setAttribute('aria-pressed', x === b)); });
$('wis').onclick = () => { lijnen = []; teken(); };

/* Teaser: Instagram vult van rechtsonder naar linksboven */
$('tegels').innerHTML = Array.from({length: 9}, (_, i) => `<div class="tegel"><i style="background-position:${i % 3 * 50}% ${Math.floor(i / 3) * 50}%"></i></div>`).join('');
const tegels = all('.tegel'), weken = all('button', $('weken'));
const week = b => {
  weken.forEach(x => x.setAttribute('aria-expanded', x === b));
  tegels.forEach((t, i) => t.classList.toggle('aan', 9 - i <= +b.dataset.n));
  $('bio').textContent = b.dataset.bio;
};
weken.forEach(b => b.onclick = () => week(b)); week(weken[0]);

/* Videoseries */
const P = 'assets/img/';
const series = [
  {n: 'Wat ontbreekt er nog?', b: '#8E4945', t: '#F8E6CF', img: 'woo-verf.webp',
   s: [['Vraag in beeld', 'Wat ontbreekt er nog aan de wereld?'], ['Een kind denkt na en antwoordt', '"Een glijbaan. Naar school."'], ['Woo pakt zijn kwast', 'Woo is al begonnen.']],
   w: 'Eén vraag aan kinderen van 4 tot 9 jaar. Niets voorgezegd.', y: 'Moeders sturen dit door naar andere moeders. En elk antwoord is stof voor een nieuwe strip.', c: 'Op de muur achter het kind verschijnt een schets van het antwoord.'},
  {n: 'Zelf aangekleed', b: '#83C3B8', t: '#191814', img: 'shirt-voor.webp',
   s: [['Dichte slaapkamerdeur', 'Vandaag kleedt hij zich zelf aan.'], ['De deur gaat open', 'Regenlaarzen. Tutu. Zwembril.'], ['Moeder kijkt, zegt niks', 'Staat hem goed.']],
   w: 'Kinderen kiezen hun outfit helemaal zelf. Het shirt past overal bij.', y: 'Elke ouder kent dit moment. Het is grappig, makkelijk na te doen en zegt precies waar je merk voor staat.', c: 'Ouders kunnen zelf meedoen met hun eigen video.'},
  {n: 'Stap erdoor', b: '#191814', t: '#F8E6CF', img: 'portaal.webp',
   s: [['Grijze stoep, gewone jas', 'Een doodgewone maandag.'], ['Het kind raakt het kader aan', 'Wat zit hierachter?'], ['Eén stap, nieuwe wereld', 'Een wereld van jezelf.']],
   w: 'Een kind stapt door The Moving Frame en komt er ergens anders uit.', y: 'De overgang houdt mensen vast tot het einde, en het kader maakt je merk in één tel herkenbaar.', c: 'Dit wordt ook de launchvideo en de belangrijkste advertentie.'},
  {n: 'Van engineer naar kidswear', b: '#F8E6CF', t: '#191814', img: 'shirt-achter.webp',
   s: [['Busra, recht in de camera', 'Ik kom uit de engineering.'], ['Lege kledingrekken', 'En vond niks leuks voor mijn kind.'], ['De doos gaat open', 'Dus maak ik het zelf.']],
   w: 'Jij vertelt hoe het merk ontstaat: samples, twijfels, foutjes en trots.', y: 'Mensen kopen van een nieuw merk als ze weten wie erachter zit. En nog niet af zijn past bij je verhaal.', c: 'Een deel film je zelf met je telefoon. Wij geven de vragen en monteren.'},
  {n: 'Woo Comics in beweging', b: '#F8E6CF', t: '#191814', vol: 1, imgs: ['vak-1.jpg', 'vak-2.jpg', ''],
   s: [['Eerste vakje beweegt', 'Iedereen zingt dezelfde noot.'], ['Tweede vakje', 'Behalve Woo.'], ['Leeg vakje', 'En toen? Teken het zelf.']],
   w: 'Jouw strips, kort tot leven gebracht en altijd met een open einde.', y: 'Kinderen willen weten hoe het afloopt. Ouders zien de gedachte achter het merk zonder dat je die hoeft uit te leggen.', c: 'Ook als post om doorheen te vegen, met een leeg vakje aan het eind.'}
];
let nu = 0, shot = 0;
$('lijst').innerHTML = series.map((s, i) => `<button role="tab" id="serie-${i}" aria-controls="uitleg">${s.n}</button>`).join('');
const tabs = all('button', $('lijst'));
const toonShot = () => {
  const s = series[nu], f = s.imgs ? s.imgs[shot] : s.img, im = $('beeld');
  $('scherm').style.cssText = `--b:${s.b};--t:${s.t}`;
  $('shot').textContent = s.s[shot][0]; $('tekst').textContent = s.s[shot][1];
  im.style.display = f ? '' : 'none'; if (f) im.src = P + f; im.className = s.vol ? 'vol' : '';
  all('i', $('stand')).forEach((x, i) => x.classList.toggle('nu', i <= shot));
};
const toonSerie = i => {
  nu = i; shot = 0; const s = series[i];
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; });
  $('uitleg').innerHTML = `<h3>${s.n}</h3><dl><dt>Wat je ziet</dt><dd>${s.w}</dd><dt>Waarom het werkt</dt><dd>${s.y}</dd><dt>Extra</dt><dd>${s.c}</dd></dl>`;
  toonShot();
};
tabs.forEach((t, i) => {
  t.onclick = () => toonSerie(i);
  t.onkeydown = e => { const d = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key]; if (d) { e.preventDefault(); const j = (i + d + 5) % 5; toonSerie(j); tabs[j].focus(); } };
});
$('scherm').onclick = () => { shot = (shot + 1) % 3; toonShot(); };
toonSerie(0);

/* Advertentiebudget: teaser, launch en vervolg tellen op tot het pakketbedrag */
const ads = [[200, 300, 100], [300, 400, 200], [400, 500, 350]];
const uitleg = ['Bereik en aanmeldingen voor de wachtlijst', 'Verkeer naar het shirt', 'Terughalen wie al eens keek'];
const toonAds = i => {
  const a = ads[i], tot = a.reduce((x, y) => x + y);
  all('button', $('kies')).forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  $('fasen').innerHTML = ['Teaser', 'Launch', 'Vervolg'].map((n, j) => `<div class="fase"><b>${n}</b><div class="baan" style="--w:${a[j] / 500 * 78}%"><i></i><b>€${a[j]}</b></div><small>${uitleg[j]}${i === 2 && j === 2 ? ', plus een test op TikTok' : ''}</small></div>`).join('')
    + `<p style="margin:20px 0 0"><b>Samen €${nl(tot)}</b></p>`;
  const r = (n, s) => nl(Math.round(n / s) * s);
  $('vert').textContent = `${r(tot / 14 * 1000, 1000)} tot ${r(tot / 8 * 1000, 1000)}`;
  $('klik').textContent = `${r(tot / .7, 50)} tot ${r(tot / .45, 50)}`;
};
all('button', $('kies')).forEach((b, i) => b.onclick = () => toonAds(i)); toonAds(1);

/* Vergelijking */
const pakket = ['De kier', 'De doorgang', 'De wereld'];
$('tabel').innerHTML = [
  ['Totaal, excl. btw', '€3.000', '€4.000', '€5.000'],
  ['Waarvan advertenties', '€600', '€900', '€1.250'],
  ["Korte video's", '8', '12', '16'],
  ['Strips en visuals', '8', '12', '16'],
  ['Opnames', '1 middag', '1 dag', '1 dag en 1 middag'],
  ['The Moving Frame', 'Klein, voor de lens', "Zo'n 2 meter hoog", "Zo'n 2 meter hoog, plus een middag voor gezinnen"],
  ['Advertenties op', 'Instagram', 'Instagram', 'Instagram en een test op TikTok'],
  ['Moeders die meedoen', 'Geen', '3', '8'],
  ['Raamstickers van Woo in Eindhoven', 'Nee', 'Nee', 'Ja'],
  ['Mails aan de wachtlijst', '1', '2', '4'],
  ['Samen terugkijken', 'Halverwege en aan het eind', 'Elke maand', 'Elke twee weken'],
  ['Idee voor drop twee', 'Advies in de eindevaluatie', 'Advies in de eindevaluatie', 'Uitgewerkt campagneconcept']
].map(([k, ...v]) => `<tr><th scope="row">${k}</th>${v.map((x, i) => `<td data-p="${pakket[i]}">${x}</td>`).join('')}</tr>`).join('');
}
