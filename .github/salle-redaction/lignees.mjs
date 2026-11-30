/* Suivre chaque ligne d'un pad Framapad (Etherpad) dans son historique.
 * L'export « etherpad » donne toutes les révisions (changesets). On les rejoue une à une ;
 * à chaque révision, une ligne retouchée (faute corrigée, prénom ajouté) garde son identifiant,
 * une ligne nouvelle en reçoit un (révision de naissance + rang). Tout est déterministe :
 * rejouer le même historique redonne les mêmes identifiants. */

const b36 = (s) => parseInt(s, 36);

// applique un changeset Etherpad (« Z:ancienne>diff|ops$banque ») à un texte
export function appliquer(texte, cs) {
  const dollar = cs.indexOf('$');
  const tete = dollar < 0 ? cs : cs.slice(0, dollar), banque = dollar < 0 ? '' : cs.slice(dollar + 1);
  const m = tete.match(/^Z:[0-9a-z]+[<>][0-9a-z]+/);
  if (!m) throw new Error('changeset illisible');
  const ops = tete.slice(m[0].length);
  let out = '', pos = 0, bp = 0;
  for (const o of ops.matchAll(/((?:\*[0-9a-z]+)*)(?:\|([0-9a-z]+))?([-+=])([0-9a-z]+)/g)) {
    const n = b36(o[4]);
    if (o[3] === '=') { out += texte.slice(pos, pos + n); pos += n; }
    else if (o[3] === '-') pos += n;
    else { out += banque.slice(bp, bp + n); bp += n; }
  }
  return out + texte.slice(pos);
}

const plat = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
function ressemblance(a, b) {
  a = plat(a); b = plat(b);
  if (a === b) return 1;
  if (!a || !b) return 0;
  if (a.startsWith(b) || b.startsWith(a)) return 0.9;   // on tape la ligne, ou on ajoute un prénom au bout
  const bi = (s) => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); } return m; };
  const x = bi(a), y = bi(b); let c = 0, t = 0;
  for (const [k, v] of x) { c += Math.min(v, y.get(k) || 0); t += v; }
  for (const v of y.values()) t += v;
  return t ? 2 * c / t : 0;
}

// lignes d'avant (avec identifiants) → lignes d'après
function relier(avant, apres, rev, ts) {
  let d = 0; while (d < avant.length && d < apres.length && avant[d].texte === apres[d]) d++;
  let f = 0; while (f < avant.length - d && f < apres.length - d && avant[avant.length - 1 - f].texte === apres[apres.length - 1 - f]) f++;
  const res = new Array(apres.length);
  for (let i = 0; i < d; i++) res[i] = avant[i];
  for (let i = 0; i < f; i++) res[apres.length - 1 - i] = avant[avant.length - 1 - i];
  const A = avant.slice(d, avant.length - f), B = apres.slice(d, apres.length - f);
  const libres = new Set(A.keys()), pris = new Set();
  // d'abord les lignes identiques (déplacées), puis les plus ressemblantes
  B.forEach((t, j) => { for (const i of libres) if (A[i].texte === t) { res[d + j] = A[i]; libres.delete(i); pris.add(j); break; } });
  const paires = [];
  B.forEach((t, j) => { if (!pris.has(j) && t.trim()) for (const i of libres) { const r = ressemblance(A[i].texte, t); if (r >= 0.5) paires.push([r, i, j]); } });
  paires.sort((x, y) => y[0] - x[0]);
  for (const [, i, j] of paires) if (libres.has(i) && !pris.has(j)) { res[d + j] = A[i]; libres.delete(i); pris.add(j); }
  B.forEach((t, j) => { if (!pris.has(j)) res[d + j] = { id: `${rev}.${j}`, texte: t, versions: [] }; });
  for (let k = 0; k < res.length; k++) {
    const L = res[k], t = apres[k];
    if (L.texte !== t || !L.versions.length) {
      const v = L.versions[L.versions.length - 1]; if (v) v.duree = ts - v.debut;
      L.texte = t; L.versions.push({ texte: t, debut: ts, duree: 0 });
    }
  }
  return res;
}

// export « etherpad » (JSON) → { texte, lignes: [{ id, texte, versions: [{ texte, debut, duree }] }] }
export function lignees(exp) {
  const cle = Object.keys(exp).find((k) => k.startsWith('pad:') && !k.includes(':revs:') && !k.includes(':chat:'));
  if (!cle) throw new Error('export sans pad');
  const revs = Object.keys(exp).filter((k) => k.startsWith(cle + ':revs:')).map((k) => +k.slice(cle.length + 6)).sort((a, b) => a - b);
  let texte = '', lignes = [];
  for (const r of revs) {
    const { changeset, meta } = exp[`${cle}:revs:${r}`];
    texte = appliquer(texte, changeset);
    lignes = relier(lignes, texte.split('\n'), r, (meta && meta.timestamp) || 0);
  }
  const attendu = exp[cle].atext && exp[cle].atext.text;
  if (attendu != null && attendu.replace(/\n+$/, '') !== texte.replace(/\n+$/, '')) throw new Error('historique rejoué différent du texte');
  const maintenant = Date.now();
  for (const L of lignes) { const v = L.versions[L.versions.length - 1]; if (v) v.duree = maintenant - v.debut; }
  return { texte, lignes: lignes.filter((L) => L.texte.trim()) };
}
