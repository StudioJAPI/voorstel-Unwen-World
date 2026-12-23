{
const $ = id => document.getElementById(id);
const all = (s, r = document) => [...r.querySelectorAll(s)];
const nl = n => n.toLocaleString('nl-NL');

/* Opening: Woo kijkt de bezoeker na */
const svg = $('woo'), pupils = all('.pupil');
const smal = matchMedia('(max-width:1020px)');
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

/* Aanloop: de pagina vult van rechtsonder naar linksboven, zoals Instagram dat doet */
const posts = [
  ['#8E4945', '#F8E6CF', 'Wat ontbreekt er nog?'], ['#83C3B8', '#191814', 'Zelf aange\u00ADkleed'],
  ['#83C3B8', '', '', 'vak-1.jpg', 'cover'], ['#191814', '#F8E6CF', 'Mama begint een merk'],
  ['#F8E6CF', '', '', 'shirt-achter.webp'], ['#F8E6CF', '#8E4945', 'Voor\u00ADlezen met Woo'],
  ['#8E4945', '', '', 'shirt-voor.webp'], ['#83C3B8', '#191814', 'Voor\u00ADverkoop open'],
  ['#191814', '', '', 'portaal.webp']
];
$('tegels').innerHTML = posts.map(([b, t, x, img, fit]) => `<div class="tegel"><i style="background-color:${b};color:${t}">${img ? `<img class="${fit || ''}" src="assets/img/${img}" alt="">` : x}</i></div>`).reverse().join('');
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
   s: [['Moeder stelt de vraag', 'Wat ontbreekt er nog aan de wereld?'], ['Kind denkt heel lang na', '"Een glijbaan. Naar school."'], ['Moeder houdt zich groot', '"En wie gaat dat betalen?" "Jij."']],
   c: 'Een moeder en haar kind, aan de keukentafel.', w: 'Eén vraag, geen script. De antwoorden zijn van het kind, de reactie is van mama.', y: 'Moeders sturen dit door naar andere moeders. En elk antwoord is stof voor een nieuwe strip.'},
  {n: 'Zelf aangekleed', b: '#83C3B8', t: '#191814', img: 'shirt-voor.webp',
   s: [['Moeder voor een dichte deur', 'Vandaag kleedt hij zich zelf aan.'], ['De deur gaat open', 'Regenlaarzen. Tutu. Zwembril.'], ['Moeder slikt haar commentaar in', 'Staat je goed, schat.']],
   c: 'Een kind met een eigen smaak en een moeder die niks mag zeggen.', w: 'Het kind kiest de hele outfit. Alleen het shirt staat vast.', y: 'Elke moeder kent dit moment. Het is grappig en zegt precies waar je merk voor staat.'},
  {n: 'Stap erdoor', b: '#191814', t: '#F8E6CF', img: 'portaal.webp',
   s: [['Kind sleept het kader mee', 'Mam, hou eens vast.'], ['Eén stap erdoor', 'Aan de andere kant is alles anders.'], ['Moeder kijkt om de rand', '"Mag ik ook?"']],
   c: 'Een kind dat voorgaat en een moeder die volgt.', w: 'Het kind stapt door The Moving Frame en staat ineens op een andere plek, met het shirt aan.', y: 'De overgang houdt mensen vast tot het einde. Dit is ook de launchvideo.'},
  {n: 'Mama begint een merk', b: '#F8E6CF', t: '#191814', img: 'shirt-achter.webp',
   s: [['Busra, recht in de camera', 'Ik kom uit de engineering.'], ['Bij een kledingrek', 'En vond niks leuks voor mijn kind.'], ['De doos met samples gaat open', 'Dus maak ik het zelf.']],
   c: 'Jij, met de eerste moeders en kinderen die het shirt passen.', w: 'Hoe het merk ontstaat: samples, twijfels, foutjes en trots.', y: 'Mensen kopen eerder van een nieuw merk als ze weten wie erachter zit. En jij bent zelf de doelgroep.'},
  {n: 'Voorlezen met Woo', b: '#F8E6CF', t: '#191814', vol: 1, imgs: ['vak-1.jpg', 'vak-2.jpg', ''],
   s: [['Moeder leest de strip voor', 'Iedereen zingt dezelfde noot.'], ['Kind wijst Woo aan', '"Behalve hij!"'], ['Het laatste vakje is leeg', 'En toen? Het kind mag het zeggen.']],
   c: 'Een moeder en kind samen op de bank.', w: 'Een Woo Comic zonder einde. Het kind verzint en tekent hoe het afloopt.', y: 'Je leert Woo kennen door de ogen van een kind, zonder dat iemand het merk hoeft uit te leggen.'}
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
  $('uitleg').innerHTML = `<h3>${s.n}</h3><dl><dt>Wie er meespelen</dt><dd>${s.c}</dd><dt>Wat je ziet</dt><dd>${s.w}</dd><dt>Waarom het werkt</dt><dd>${s.y}</dd></dl>`;
  toonShot();
};
tabs.forEach((t, i) => {
  t.onclick = () => toonSerie(i);
  t.onkeydown = e => { const d = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key]; if (d) { e.preventDefault(); const j = (i + d + 5) % 5; toonSerie(j); tabs[j].focus(); } };
});
$('scherm').onclick = () => { shot = (shot + 1) % 3; toonShot(); };
toonSerie(0);

/* Advertentiebudget: losse keuze, dezelfde stand in beide blokken */
const budget = [0, 300, 600, 900], verdeling = [.2, .5, .3];
const fase = [['Voorverkoop', 'Rustig opstarten, een klein bedrag per dag'], ['Launch', 'Naar het shirt, met de beste video\u2019s'], ['Vervolg', 'Terughalen wie al eens keek']];
const pakket = [['De kier'], ['De doorgang'], ['De wereld']];
/* Per onderdeel: naam, bedrag per 4 weken per pakket, uitleg (één tekst of één per pakket) */
const verdeeld = ' We verdelen ze over de twaalf weken.';
const regels = [
  ['Strategie en contentplan', [100, 100, 125], 'Een kick-off met jou, de keuze van de videoseries en een contentkalender voor alle twaalf weken. Jij geeft akkoord voordat we beginnen.'],
  ['Voorbereiding', [75, 100, 125], 'Een draaiboek per video, moeders en kinderen zoeken en inplannen, de toestemmingen en een draagbaar checkerkader van ongeveer een meter.'],
  ['Filmen', [200, 275, 400], ['Eén keer een halve dag met z\u2019n tweeën op locatie, met 2 moeders en hun kind.', 'Eén keer een hele dag met z\u2019n tweeën op locatie, met 3 moeders en hun kind.', 'Twee keer een halve dag met z\u2019n tweeën op locatie, met in totaal 4 moeders en hun kind.'].map(x => x + verdeeld.replace('ze', 'de video\u2019s'))],
  ['Montage', [225, 325, 425], [2, 3, 4].map(n => `Elke 4 weken ${n} verticale video\u2019s van maximaal 60 seconden, met ondertiteling, geluid en kleurcorrectie.`)],
  ['Fotografie', [100, 150, 175], [4, 8, 10].map(n => `Elke 4 weken ${n} bewerkte foto\u2019s van kinderen in het shirt, door ons gemaakt tijdens de opnames. Ook voor je webshop.`)],
  ['Strips en visuals', [75, 100, 125], [2, 3, 4].map(n => `Elke 4 weken ${n} posts met Woo, gemaakt met jouw eigen tekeningen.`)],
  ['Plaatsen en bijschriften', [100, 125, 125], 'Je accounts op Instagram en TikTok ingericht, bijschriften geschreven en alles ingepland en geplaatst.'],
  ['Meta-advertenties beheren', [100, 100, 100], 'Je advertentieaccount ingericht, de advertenties gemaakt van je beste video\u2019s en tussentijds bijgestuurd.'],
  ['Evaluatie', [25, 50, 50], ['Aan het eind de resultaten op een rij, met advies voor drop twee.', 'Halverwege en aan het eind de resultaten op een rij, met advies voor drop twee.', 'Halverwege en aan het eind de resultaten op een rij, met advies voor drop twee.']]
];
const aantal = [[2, 2, 4], [3, 3, 8], [4, 4, 10]];
const blokken = [['Week 1 t/m 4', 'Aanloop'], ['Week 5 t/m 8', 'Launch'], ['Week 9 t/m 12', 'Doorbouwen']];
pakket.forEach((p, i) => { p[2] = regels.reduce((t, r) => t + r[1][i], 0); p[1] = p[2] * 3; });
let ad = 0, pk = 1;
const knoppen = (id, namen, kies) => { $(id).innerHTML = namen.map(n => `<button type="button">${n}</button>`).join(''); all('button', $(id)).forEach((b, i) => b.onclick = () => { kies(i); toon(); }); };
const druk = (id, i) => all('button', $(id)).forEach((b, k) => b.setAttribute('aria-pressed', i === k));
const rond = (n, s) => nl(Math.round(n / s) * s);
function toon() {
  const t = budget[ad];
  druk('kies', ad); druk('somAds', ad); druk('somPakket', pk);
  $('uitkomst').hidden = $('reken').hidden = !t;
  $('fasen').innerHTML = t ? fase.map(([n, u], k) => `<div class="fase"><b>${n}</b><div class="baan" style="--w:${t * verdeling[k] / 450 * 76}%"><i></i><b>€${t * verdeling[k]}</b></div><small>${u}</small></div>`).join('')
    : '<p style="font-size:19px">Alles organisch op Instagram en TikTok. Je groeit rustiger en ziet eerst welke video\u2019s aanslaan. Later alsnog adverteren kan altijd.</p>';
  if (t) { $('vert').textContent = `${rond(t / 14 * 1000, 1000)} tot ${rond(t / 8 * 1000, 1000)}`; $('klik').textContent = `${rond(t / .7, 10)} tot ${rond(t / .45, 10)}`; }
  const tot = pakket[pk][1] + t;
  const [v, z, f] = aantal[pk], prijs = pakket[pk][1], per4 = pakket[pk][2];
  $('blokken').innerHTML = blokken.map(([w, n]) => `<div><span>${w}</span><h4>${n}</h4><ul><li><b>${v}</b> video\u2019s</li><li><b>${z}</b> strips of visuals</li><li><b>${f}</b> foto\u2019s</li></ul><p>€${nl(per4)}</p></div>`).join('');
  $('samen').textContent = `Na twaalf weken heb je ${v * 3} video\u2019s, ${z * 3} strips en visuals en ${f * 3} foto\u2019s.`;
  $('regels').innerHTML = regels.map(([n, e, x]) => `<li class="regel"><b>${n}</b><span>${Array.isArray(x) ? x[pk] : x}</span><b class="bedrag">€${nl(e[pk])}</b></li>`).join('');
  $('subnaam').textContent = pakket[pk][0] + ', per 4 weken';
  const btw = n => (n * 1.21).toLocaleString('nl-NL', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  $('subbtw').innerHTML = `<b>3 x €${nl(per4)} = €${nl(prijs)} voor twaalf weken.</b> Met 21% btw is dat €${btw(per4)} per 4 weken, €${btw(prijs)} in totaal.`;
  $('subbedrag').textContent = '€' + nl(per4);
  $('adbedrag').textContent = '€' + t;
  $('totaal').textContent = '€' + nl(tot);
  $('oordeel').textContent = (tot <= 4000 ? 'Past binnen je budget van €4.000.' : `€${nl(tot - 4000)} boven je budget van €4.000.`) + ' Exclusief btw.';
}
const namen = budget.map(b => b ? '€' + b : 'Geen');
knoppen('kies', namen, i => ad = i); knoppen('somAds', namen, i => ad = i); knoppen('somPakket', pakket.map(p => p[0]), i => pk = i);
toon();
}
