// Правила заказа отдельно от страницы, проверяются без браузера: node tools/test_zakaz.mjs
const NB = '\u00a0';
export const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, NB) + NB + '₽';
const MES = 'января,февраля,марта,апреля,мая,июня,июля,августа,сентября,октября,ноября,декабря'.split(',');
const malenkoy = s => s[0].toLowerCase() + s.slice(1);
/** Дата и час в Ижевске, где бы ни сидел покупатель (UTC+4) */
export const izhevsk = (t = Date.now()) => { const d = new Date(+t + 4 * 36e5); return { g: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), chas: d.getUTCHours() }; };
export const den = (s, plus) => { const x = new Date(Date.UTC(s.g, s.m, s.d + plus)); return { g: x.getUTCFullYear(), m: x.getUTCMonth(), d: x.getUTCDate() }; };
export const slovom = x => x.d + ' ' + MES[x.m];
export const iso = x => x.g + '-' + String(x.m + 1).padStart(2, '0') + '-' + String(x.d).padStart(2, '0');
export function itog(pozicii) {
  const s = pozicii.reduce((a, x) => a + x.p * x.k, 0), ot = pozicii.some(x => x.ot), sht = pozicii.reduce((a, x) => a + x.k, 0);
  return { s, ot, sht, tekst: (ot ? 'от' + NB : '') + rub(s) };
}
/** Текст заказа. В нём только то, что человек выбрал сам. */
export function pismo({ pozicii, den = '', vremya = '', kak = '', adres = '' }) {
  if (!pozicii.length) return '';
  const i = itog(pozicii), L = ['Здравствуйте! Хочу заказать:'];
  for (const x of pozicii) L.push(`"${x.n}" (${malenkoy(x.o)})` + (x.cvet ? `, ${malenkoy(x.cvet)}` : '') + (x.k > 1 ? `, ${x.k}${NB}шт` : '') + `, ${x.ot ? 'от' + NB : ''}${rub(x.p * x.k)}`);
  const kogda = [den && 'на ' + den, vremya].filter(Boolean).join(', ');
  if (kogda) L.push(kogda[0].toUpperCase() + kogda.slice(1));
  if (kak === 'd') L.push('Доставка' + (adres.trim() ? ': ' + adres.trim() : ' по Ижевску'));
  if (kak === 's') L.push('Самовывоз, Ухтомского, 11');
  if (i.sht > 1 && pozicii.length > 1) L.push('Всего ' + i.tekst + (kak === 'd' ? ' без доставки' : ''));
  if (pozicii.some(x => x.id === 'pyat')) L.push('Какие цвета сейчас есть?');
  if (i.ot) L.push('Сколько выйдет такая, как на фото?');
  if (!kogda) L.push('Когда сможете собрать?');
  if (kak === 'd') L.push('Сколько будет доставка?');
  return L.join('\n');
}
/** Просьба собрать букет по словам, а не по фото */
export function prosba({ komu = '', summa = '' }) {
  return 'Здравствуйте! ' + (komu === 'себе' ? 'Хочу букет себе' : 'Хочу подарить букет' + (komu ? ' ' + komu : '')) + (summa ? ', ' + summa : '') + '. Соберите, пожалуйста, на ваш вкус. Что посоветуете?';
}
