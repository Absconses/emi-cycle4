/* Gazette de Dupanloup : le script de la salle de rédaction (propositions des élèves + chemin de fer du rédacteur en chef).
 * Projet Apps Script de Pierre : remplacer tout le code par celui-ci, enregistrer (Ctrl + S),
 * puis Déployer > Gérer les déploiements > crayon > Version : Nouvelle version > Déployer (l'adresse /exec ne change pas).
 * Onglet « Feuille 1 » : une proposition par ligne. Colonne « retiré » : x = retirée, placé = mise dans une page.
 * Onglet « Chemin de fer » : le chemin de fer en JSON (colonne A), sa version (B1). Ne pas le modifier à la main. */
const FEUILLE = 'Feuille 1';
const ONGLET_CHEMIN = 'Chemin de fer';
const TABLEAU = '1l9_141IMCrM0xzlqnCD2DmyBr_70B83p1pIRJXvKxRU';   // id du tableau
// empreinte SHA-256 de la clé du rédacteur en chef (la clé elle-même n'est écrite nulle part en clair)
const CHEF_SHA = '5872596827bb88a41cb64d3f05b16ba1785f79f3e86edee8f840d47ad51c5d30';
const classeur = () => SpreadsheetApp.openById(TABLEAU);
const feuille = () => classeur().getSheetByName(FEUILLE);
const sortie = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function estChef(cle) {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(cle || ''), Utilities.Charset.UTF_8);
  return b.map((x) => ((x + 256) % 256).toString(16).padStart(2, '0')).join('') === CHEF_SHA;
}

function ongletChemin() { return classeur().getSheetByName(ONGLET_CHEMIN) || classeur().insertSheet(ONGLET_CHEMIN); }
function lireChemin() {
  const f = ongletChemin(), n = Math.max(1, f.getLastRow());
  const a = f.getRange(1, 1, n, 2).getValues();
  const txt = a.map((r) => String(r[0] || '')).join('');
  let chemin = null; try { chemin = txt ? JSON.parse(txt) : null; } catch (e) { chemin = null; }
  return { chemin: chemin, version: Number(a[0][1]) || 0 };
}
function ecrireChemin(chemin, version) {
  const f = ongletChemin(), txt = JSON.stringify(chemin), morceaux = [];
  for (let i = 0; i < txt.length; i += 40000) morceaux.push([txt.slice(i, i + 40000)]);
  f.getRange('A:A').clearContent();
  f.getRange(1, 1, morceaux.length, 1).setNumberFormat('@').setValues(morceaux);
  f.getRange('B1').setValue(version);
}

function doGet() {
  const v = feuille().getDataRange().getDisplayValues().slice(1);
  const ligne = (r) => ({ id: r[0], date: r[1], rubrique: r[2], sujet: r[3], equipe: r[4], pad: r[5], statut: String(r[6]).trim() });
  const c = lireChemin();
  return sortie({
    propositions: v.filter((r) => r[0] && !String(r[6]).trim()).map(ligne),
    retirees: v.filter((r) => r[0] && String(r[6]).trim().toLowerCase() === 'x').map(ligne).slice(-60),
    chemin: c.chemin, version: c.version,
  });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return sortie({ ok: false, erreur: 'illisible' }); }
  if (d.action) return actionChef(d);
  // pas de formule : une cellule qui commence par = + - @ est gardée comme du texte
  const net = (s, n) => { const t = String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n); return /^[=+\-@]/.test(t) ? "'" + t : t; };
  const sujet = net(d.sujet, 120), equipe = net(d.equipe, 120), rubrique = net(d.rubrique, 40), pad = String(d.pad || '').slice(0, 50);
  if (d.piege) return sortie({ ok: true, id: 'x', pad: pad });
  if (sujet.length < 3 || !equipe) return sortie({ ok: false, erreur: 'Écris ton sujet et vos prénoms.' });
  if (!/^(gazette-dupanloup|gdp)-n\d+-[a-z0-9-]+$/.test(pad)) return sortie({ ok: false, erreur: 'pad' });
  const verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    const f = feuille(), v = f.getDataRange().getValues();
    const deja = v.find((r) => r[5] === pad && !String(r[6]).trim());
    if (deja) return sortie({ ok: true, id: deja[0], pad: pad });
    if (v.length > 500) return sortie({ ok: false, erreur: 'La boîte est pleine : préviens le rédacteur en chef.' });
    const id = 'f' + Date.now().toString(36);
    f.appendRow([id, Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd HH:mm'), rubrique, sujet, equipe, pad, '']);
    return sortie({ ok: true, id: id, pad: pad });
  } finally { verrou.releaseLock(); }
}

// les actions du rédacteur en chef : enregistrer le chemin de fer, retirer / placer / remettre une proposition
function actionChef(d) {
  if (!estChef(d.cle)) return sortie({ ok: false, erreur: 'chef' });
  const verrou = LockService.getScriptLock();
  verrou.waitLock(15000);
  try {
    if (d.action === 'chemin') {
      const c = lireChemin();
      if (Number(d.version) !== c.version) return sortie({ ok: false, conflit: true, chemin: c.chemin, version: c.version });
      if (!d.chemin || !Array.isArray(d.chemin.numeros)) return sortie({ ok: false, erreur: 'chemin illisible' });
      if (JSON.stringify(d.chemin).length > 400000) return sortie({ ok: false, erreur: 'chemin trop long' });
      ecrireChemin(d.chemin, c.version + 1);
      return sortie({ ok: true, version: c.version + 1 });
    }
    if (d.action === 'proposition') {
      const statut = { '': '', x: 'x', place: 'placé' }[d.statut];
      if (statut == null) return sortie({ ok: false, erreur: 'statut' });
      const f = feuille(), v = f.getDataRange().getValues();
      const i = v.findIndex((r, k) => k > 0 && String(r[0]) === String(d.id));
      if (i < 0) return sortie({ ok: false, erreur: 'introuvable' });
      f.getRange(i + 1, 7).setValue(statut);
      return sortie({ ok: true });
    }
    return sortie({ ok: false, erreur: 'action' });
  } finally { verrou.releaseLock(); }
}
