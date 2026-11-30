/* Sauvegarde du jour de la salle de rédaction, sur la branche salle-redaction-archives (avec son historique) :
 * le texte de chaque pad d'article (y compris ceux dont la ligne a été effacée), la conférence, la boîte à sujets,
 * et l'historique complet (export etherpad) de la conférence et de la boîte.
 * Un pad qui disparaît de la page garde son dernier fichier : rien n'est jamais retiré de la sauvegarde.
 * Usage : node archiver.mjs cache.json dossier-histoires dossier-archive */
import fs from 'node:fs';
import path from 'node:path';
const [cacheF, histoires, dest] = process.argv.slice(2);
const c = JSON.parse(fs.readFileSync(cacheF, 'utf8'));
const ecrire = (f, t) => { fs.mkdirSync(path.dirname(path.join(dest, f)), { recursive: true }); fs.writeFileSync(path.join(dest, f), t); };
const sur = (n) => n.replace(/[^a-zA-Z0-9._-]/g, '_');
let n = 0;
for (const [nom, t] of Object.entries(c.pads || {})) if (t && t.trim()) { ecrire(`pads/${sur(nom)}.txt`, t); n++; }
for (const e of c.effaces || []) if (e.texte && e.texte.trim()) { ecrire(`pads/${sur(e.pad)}.txt`, e.texte); n++; }
ecrire('conference.txt', c.conference || '');
ecrire('boite-a-sujets.txt', c.boite || '');
for (const f of fs.existsSync(histoires) ? fs.readdirSync(histoires) : []) ecrire(`historique/${f}`, fs.readFileSync(path.join(histoires, f)));
ecrire('LISEZMOI.md', `# Sauvegardes de la salle de rédaction\n\nUne sauvegarde par jour, faite par le workflow « Salle de rédaction ». Chaque version est un commit : l'onglet « History » de GitHub montre un fichier à une date donnée.\n\n- pads/ : le texte de chaque article\n- conference.txt, boite-a-sujets.txt : les deux pads de pilotage\n- historique/ : leur historique complet (export etherpad, réimportable dans Framapad)\n\nDernière sauvegarde : ${c.lu}\n`);
console.log(`sauvegarde : ${n} pads`);
