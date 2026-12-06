/* Gazette de Dupanloup : le formulaire « Lancer un article » de la salle de rédaction.
 * À coller dans le tableau « Gazette de Dupanloup · propositions d'articles » :
 * Extensions > Apps Script, remplacer tout le code par celui-ci, enregistrer,
 * puis Déployer > Nouveau déploiement > type « Application Web »,
 * « Exécuter en tant que : moi », « Qui a accès : tout le monde ». Copier l'URL de l'application Web.
 * Retirer une proposition : écrire x dans la colonne « retiré ». Ne pas modifier la colonne « pad ». */
const FEUILLE = 'Feuille 1';
const TABLEAU = '1l9_141IMCrM0xzlqnCD2DmyBr_70B83p1pIRJXvKxRU';   // id du tableau des propositions
const feuille = () => SpreadsheetApp.openById(TABLEAU).getSheetByName(FEUILLE);
const sortie = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function doGet() {
  const v = feuille().getDataRange().getDisplayValues().slice(1);
  return sortie({ propositions: v.filter((r) => r[0] && !String(r[6]).trim())
    .map((r) => ({ id: r[0], date: r[1], rubrique: r[2], sujet: r[3], equipe: r[4], pad: r[5] })) });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return sortie({ ok: false, erreur: 'illisible' }); }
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
