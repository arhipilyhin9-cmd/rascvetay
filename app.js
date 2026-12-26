import { rub, izhevsk, den, slovom, iso, itog, pismo, prosba } from './zakaz.js';
const q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
const T = JSON.parse(q('#tovary').textContent), ZK = q('#zakaz'), MN = q('#menu'), FT = q('#foto'), CHAT = q('#ot').href;
let Z = {}; try { Z = JSON.parse(sessionStorage.getItem('rascvetay') || '{}'); } catch {}
for (const k in Z) if (!T[k.split('|')[0]] || !(Z[k] > 0)) delete Z[k];
const pozicii = () => Object.entries(Z).map(([k, n]) => { const [id, cvet] = k.split('|'); return { key: k, id, cvet: cvet || '', k: n, ...T[id] }; });

/* окна: "Назад" на телефоне закрывает окно, а не страницу */
function otkryt(d) { if (d.open) return; d.showModal(); d.focus(); d.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; history.pushState({ okno: 1 }, ''); }
function zakryt(d) { if (d.open) d.close(); }
/* из фото сразу в заказ: окно меняется, шаг "Назад" остаётся один */
let smena = false; function vmesto(a, b) { smena = true; a.close(); b.showModal(); b.focus(); b.scrollTop = 0; }
for (const d of [ZK, MN, FT]) {
  d.addEventListener('close', () => { if (smena) { smena = false; return; } document.documentElement.style.overflow = ''; if (history.state?.okno) history.back(); polosa(); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-zakryt]')) zakryt(d); });
}
addEventListener('popstate', () => { zakryt(ZK); zakryt(MN); zakryt(FT); });
/* переход к разделу из окна: сначала окно, потом раздел */
qa('dialog a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const c = q(a.getAttribute('href')); zakryt(a.closest('dialog')); setTimeout(() => { c.scrollIntoView(); c.focus({ preventScroll: true }); }, 60); }));
q('.mb').addEventListener('click', e => { e.preventDefault(); otkryt(MN); });
q('.r').addEventListener('click', e => { e.preventDefault(); risuy(); otkryt(ZK); });

/* дни по Ижевску: после 22:00 "сегодня" уже нет, 31 декабря стоит, пока до него больше дня */
const seychas = izhevsk(), F = q('#fz'), dni = { segodnya: den(seychas, 0), zavtra: den(seychas, 1), ng: { g: seychas.g, m: 11, d: 31 } };
if (seychas.chas >= 22) q('[value=segodnya]').closest('label').hidden = true;
/* сегодня прошедшую часть дня не предлагаем */
const POZDNO = { утром: 12, днём: 17 };
q('[value=ng]').closest('label').hidden = !(seychas.m === 11 && seychas.d < 30);
F.data.min = iso(seychas.chas >= 22 ? dni.zavtra : dni.segodnya);
const v = n => { const e = q(`[name=${n}]:checked`, F); return e ? e.value : ''; };
function vybor() {
  let d = ''; const w = v('den');
  if (w === 'drugoy') { if (F.data.value && F.data.validity.valid) { const [g, m, n] = F.data.value.split('-'); d = slovom({ g: +g, m: m - 1, d: +n }); } } else if (w) d = slovom(dni[w]);
  const t = v('vremya'); return { pozicii: pozicii(), den: d, vremya: t === 'tochno' ? (F.chas.value && F.chas.validity.valid ? 'к ' + F.chas.value : '') : t, kak: v('kak'), adres: F.adres.value };
}
const kart = x => x.cvet ? `img/ot-${q(`[data-imya="${x.cvet}"]`)?.value || 'fiolet'}.webp` : `img/${x.id}-480.webp`;
function risuy() {
  const P = pozicii(), i = itog(P), est = P.length > 0;
  try { sessionStorage.setItem('rascvetay', JSON.stringify(Z)); } catch {}
  q('#sp').innerHTML = P.map(x => `<li><img src="${kart(x)}" alt="" width="66" height="82"><div><h3>${x.n}</h3><p>${x.o}${x.cvet ? ', ' + x.cvet.toLowerCase() : ''}</p></div><div class="nz"><div class="ks"><button type="button" data-k="${x.key}" data-n="-1" aria-label="Убрать один, ${x.n}">-</button><span aria-live="polite">${x.k}</span><button type="button" data-k="${x.key}" data-n="1" aria-label="Добавить ещё, ${x.n}">+</button></div><b>${x.ot ? 'от ' : ''}${rub(x.p * x.k)}</b></div></li>`).join('');
  q('#pusto').hidden = est; q('#dalshe').hidden = !est; q('[data-dob]').textContent = est ? 'Добавить ещё букет' : 'Выбрать букет';
  q('.ic i').hidden = !est; q('.ic i').textContent = i.sht; q('.r').setAttribute('aria-label', est ? `Ваш заказ, ${i.sht} шт` : 'Ваш заказ, пока пусто');
  q('#po-n').textContent = `В заказе ${i.sht} шт`; q('#po-s').textContent = i.tekst; q('#ot b').textContent = i.tekst;
  tekst(); polosa();
}
function tekst() {
  const seg = v('den') === 'segodnya';
  for (const k in POZDNO) { const e = q(`[name=vremya][value=${k}]`, F), net = seg && seychas.chas >= POZDNO[k]; e.closest('label').hidden = net; if (net) e.checked = false; }
  q('#pr-v').hidden = !(v('vremya') === 'tochno' && F.chas.value && !F.chas.validity.valid);
  const w = vybor(); q('#ms').textContent = pismo(w); F.data.parentNode.hidden = v('den') !== 'drugoy'; F.chas.parentNode.hidden = v('vremya') !== 'tochno'; F.adres.hidden = w.kak !== 'd'; q('#pr-d').hidden = w.kak !== 'd';
  sbros(q('#zs'));
}
/* повторное нажатие не прибавляет букет молча, для этого в заказе есть + */
function dobavit(key) { Z[key] ||= 1; risuy(); FT.open ? vmesto(FT, ZK) : otkryt(ZK); }
qa('[data-id]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); const id = b.dataset.id; dobavit(id === 'cvet' ? 'cvet|' + q('[name=ottenok]:checked').dataset.imya : id); }));
/* фото и ценник обложки показывают букет крупно, в заказ кладёт только кнопка */
let foto = ''; const cena = t => (t.ot ? 'от\u00a0' : '') + rub(t.p);
qa('[data-foto]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); foto = b.dataset.foto; const t = T[foto], i = q('#ft-i'); i.removeAttribute('src'); i.src = `img/${foto}-900.webp`; i.alt = `${t.n}, ${t.o}`; q('#ft-n').textContent = t.n; q('#ft-o').textContent = t.o; q('#ft-z b').textContent = cena(t); otkryt(FT); }));
q('#ft-z').addEventListener('click', e => { e.preventDefault(); dobavit(foto); });
q('#sp').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; Z[k] += +b.dataset.n; if (Z[k] < 1) delete Z[k]; risuy(); const s = qa('[data-k]').find(x => x.dataset.k === k && x.dataset.n === b.dataset.n); (s || q('#zakaz [data-zakryt]')).focus(); });
F.addEventListener('input', tekst); F.addEventListener('submit', e => e.preventDefault());
F.addEventListener('change', e => { if (e.target.value === 'drugoy') { F.data.focus(); try { F.data.showPicker(); } catch {} } });

/* отправка: текст ложится в буфер до того, как откроется чат (урок L24) */
function kopirovat(t, dom) {
  const bylo = document.activeElement, p = document.createElement('textarea'); p.value = t; p.readOnly = true; p.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px';
  dom.append(p); p.focus({ preventScroll: true }); p.select(); p.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch {} p.remove(); bylo?.focus?.({ preventScroll: true }); return ok;
}
function sbros(st) { if (st.dataset.bylo) { st.textContent = st.dataset.bylo; delete st.dataset.bylo; st.nextElementSibling.hidden = true; } }
function otpravka(a, st, kakoy, dom) {
  a.addEventListener('click', e => {
    const t = kakoy(), pole = st.nextElementSibling; if (!t) { e.preventDefault(); return; }
    const vtoroy = st.dataset.bylo && !pole.hidden; if (vtoroy) return;
    st.dataset.bylo ||= st.textContent;
    if (kopirovat(t, dom())) { st.textContent = 'Текст скопирован. В чате нажмите на поле сообщения и вставьте его.'; return; }
    e.preventDefault(); pole.value = t; pole.hidden = false; pole.focus(); pole.select(); st.textContent = 'Скопируйте текст ниже и нажмите кнопку ещё раз, откроется чат.';
  });
}
otpravka(q('#ot'), q('#zs'), () => pismo(vybor()), () => ZK);
const W = q('#fw'); otpravka(q('#otw'), q('#ws'), () => prosba({ komu: q('[name=komu]:checked', W)?.value, summa: q('[name=summa]:checked', W)?.value }), () => document.body);
W.addEventListener('input', () => sbros(q('#ws')));

/* цвет настроения: семь оттенков одного букета, картинки грузятся на подходе */
const kadry = {}; let tek = null;
const kadr = n => kadry[n] ||= (() => { const i = new Image(); i.className = 'vs'; i.alt = ''; i.src = `img/ot-${n}.webp`; q('.sc div').append(i); return i; })();
function ottenok(e) { const i = kadr(e.value), da = () => { if (tek !== e.value) return; for (const k in kadry) kadry[k].classList.toggle('da', k === tek); }; tek = e.value; q('#ot-n').textContent = e.dataset.imya; q('.sc').setAttribute('aria-label', `Букет Цвет настроения, оттенок ${e.dataset.imya.toLowerCase()}`); i.decode ? i.decode().then(da, da) : da(); }
qa('[name=ottenok]').forEach(e => e.addEventListener('change', () => ottenok(e)));
new IntersectionObserver((L, o) => { if (L[0].isIntersecting) { o.disconnect(); qa('[name=ottenok]').forEach(e => kadr(e.value)); } }, { rootMargin: '500px' }).observe(q('.sc'));

/* строка заказа на телефоне: только когда есть что оформить и обложка ушла */
let oblozhka = true, niz = false; const PO = q('.nz2');
function polosa() { const da = Object.keys(Z).length > 0 && !oblozhka && !niz && !ZK.open && !MN.open && !FT.open; PO.classList.toggle('est', da); PO.inert = !da; document.documentElement.classList.toggle('pol', Object.keys(Z).length > 0); }
new IntersectionObserver(L => { oblozhka = L[0].isIntersecting; polosa(); }).observe(q('.hero .bs'));
new IntersectionObserver(L => { niz = L[0].isIntersecting; polosa(); }).observe(q('#fw'));
q('#po').addEventListener('click', () => { risuy(); otkryt(ZK); });

/* крупный системный шрифт: слово шире половины экрана, значит полка в одну колонку */
const shrift = () => { const k = document.documentElement.classList; k.remove('krupno'); if (innerWidth < 900 && qa('.t h3').some(e => e.scrollWidth > e.clientWidth + 1)) k.add('krupno'); };
document.fonts.ready.then(shrift); addEventListener('resize', shrift);

/* новогодняя полка живёт до 8 января */
if (seychas.m < 11 && !(seychas.m === 0 && seychas.d < 8)) qa('[data-ng]').forEach(e => e.hidden = true);
risuy(); document.documentElement.classList.add('js');
