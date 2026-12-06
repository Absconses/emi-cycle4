/* Copie de la salle de rédaction (club/redaction.html).
 * Framapad n'accepte que 10 exports par 1 min 30 et par adresse IP ; au-delà,
 * la requête reste en attente sans réponse. Au CDI, tous les élèves sortent
 * par la même adresse : la page ne peut pas lire les pads elle-même.
 * Ce script lit la conférence et les pads d'article à un rythme sûr, puis
 * écrit cache.json, que la page lit sur la branche salle-redaction.
 * Il lit aussi la boîte à sujets, où les élèves proposent leurs articles.
 * La lecture de la conférence reprend le code de la page, pour calculer
 * exactement les mêmes noms de pads. */
import fs from 'node:fs';
import vm from 'node:vm';

const page = fs.readFileSync(process.argv[2] || 'club/redaction.html', 'utf8');
const debut = page.indexOf('const INSTANCE'), fin = page.indexOf('/* ---- Lire un pad');
if (debut < 0 || fin < 0) throw new Error('redaction.html : repères introuvables');
const ctx = { location: { search: '' }, URLSearchParams, document: {} };
vm.createContext(ctx);
vm.runInContext(page.slice(debut, fin) + '\nthis.lire = { INSTANCE, CONFERENCE, BOITE, lireConference, ajouterPropositions, articleBoite, FORMULAIRE, depuisChemin, regler: (c) => { CORR = c; }, propositions: (p) => { PROPS = p; } };', ctx);
const { INSTANCE, CONFERENCE, BOITE, lireConference, ajouterPropositions, articleBoite, FORMULAIRE, depuisChemin, regler, propositions } = ctx.lire;
import { lignees } from './lignees.mjs';

const PAUSE = +process.env.PAUSE_MS || 9500;   // 10 exports au plus par fenêtre de 90 s
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let premier = true;
async function exporter(nom) {
  if (!premier) await pause(PAUSE);
  premier = false;
  const rep = await fetch(`${INSTANCE}/p/${encodeURIComponent(nom)}/export/txt`, { signal: AbortSignal.timeout(30000) });
  if (rep.status === 404) return '';
  if (!rep.ok) throw new Error(`${nom} : ${rep.status}`);
  return rep.text();
}

const ancien = (() => { try { return JSON.parse(fs.readFileSync(process.argv[3] || 'cache.json', 'utf8')); } catch (e) { return { pads: {} }; } })();

/* Le texte d'un pad avec tout son historique (export « etherpad ») : on y suit chaque ligne,
 * pour qu'une ligne retouchée garde son pad. Si l'historique ne vient pas, on lit le texte seul. */
async function exporterHistoire(nom) {
  if (!premier) await pause(PAUSE);
  premier = false;
  try {
    const rep = await fetch(`${INSTANCE}/p/${encodeURIComponent(nom)}/export/etherpad`, { signal: AbortSignal.timeout(60000) });
    if (!rep.ok) throw new Error(`${nom} : ${rep.status}`);
    const brut = await rep.text();
    return { ...lignees(JSON.parse(brut)), brut };
  } catch (e) {
    console.warn('historique ' + nom + ' : ' + e.message);
    return { texte: await exporter(nom), lignes: null };
  }
}

const conf = await exporterHistoire(CONFERENCE);
const conference = conf.texte;
let boite = ancien.boite || '', bt = { lignes: null };
try { bt = await exporterHistoire(BOITE); boite = bt.texte; } catch (e) { console.warn('boîte : ' + e.message); }

/* Registre : pour chaque ligne suivie (son identifiant de naissance), le pad qu'elle a reçu la première fois
 * que la copie l'a vue. Au premier passage, chaque ligne garde le pad qu'elle a aujourd'hui.
 * Une ligne de la boîte effacée reste 15 jours dans le registre : si le rédacteur en chef la place dans
 * une page de la conférence, même avec un sujet raccourci, l'article garde son pad. */
const amorce = !ancien.registre;
const avant = ancien.registre || { boite: {}, conference: {} };
const registre = { boite: {}, conference: {} }, corr = { boite: {}, conference: {} };
regler(corr);
const lus0 = lireConference(conference), N1 = (lus0.find((n) => !n.statut) || lus0[lus0.length - 1] || {}).num;
const vide = (t) => !t || !t.trim() || /Bienvenue sur Framapad/i.test(t);
const maintenant = Date.now();
const platir = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// les propositions du formulaire (tableau Google) : leur pad est fixé à l'envoi
// et le chemin de fer, quand le rédacteur en chef le gère par boutons (il remplace alors la conférence)
let formulaire = ancien.formulaire || null, chemin = ancien.chemin || null, versionChemin = ancien.versionChemin || 0, retirees = ancien.retirees || [];
if (FORMULAIRE) {
  try {
    const rep = await fetch(FORMULAIRE, { signal: AbortSignal.timeout(30000) }); const j = await rep.json();
    if (Array.isArray(j.propositions)) { formulaire = j.propositions; chemin = j.chemin || null; versionChemin = j.version || 0; retirees = j.retirees || []; }
  }
  catch (e) { console.warn('formulaire : ' + e.message); }
  propositions(formulaire || []);
  for (const r of formulaire || []) if (r.pad) registre.boite['f:' + r.id] = { pad: r.pad, texte: `${r.sujet} ${r.equipe || ''}`.trim(), vu: maintenant };
}
if (!FORMULAIRE && bt.lignes && N1) for (const L of bt.lignes) {
  const a = articleBoite(N1, L.texte); if (!a) continue;
  let garde = avant.boite[L.id] && avant.boite[L.id].pad;
  if (!garde) {
    garde = a.pad;
    // ligne née depuis la dernière copie et déjà retouchée : l'élève a peut-être ouvert le pad d'une version
    // précédente (bouton « J'ai écrit ma ligne ») ; on prend celle dont le pad a du texte
    if (!amorce) {
      const autres = [...new Set(L.versions.filter((v) => v.duree >= 15000 && v.texte.trim() !== L.texte.trim()).map((v) => (articleBoite(N1, v.texte) || {}).pad).filter((p) => p && p !== a.pad))].slice(-3);
      let meilleur = 0;
      for (const p of autres) { try { const t = await exporter(p); if (!vide(t) && t.length > meilleur) { meilleur = t.length; garde = p; } } catch (e) { /* tant pis */ } }
    }
  }
  registre.boite[L.id] = { pad: garde, texte: L.texte.trim(), vu: maintenant };
  if (garde !== a.pad) corr.boite[L.texte.trim()] = garde;
}
if (!FORMULAIRE && !bt.lignes) { registre.boite = avant.boite; Object.assign(corr.boite, (ancien.corr || {}).boite); }
else for (const [id, r] of Object.entries(avant.boite)) if (!registre.boite[id] && maintenant - r.vu < 15 * 864e5) registre.boite[id] = r;

if (conf.lignes && !chemin) {
  const padsConf = new Map();
  for (const n of lireConference(conference)) for (const p of n.pages) for (const a of p.articles) padsConf.set(a.ligne, a);
  const dejaPris = new Set(Object.values(avant.conference).map((r) => r.pad));
  for (const L of conf.lignes) {
    const l = L.texte.trim(), a = padsConf.get(l); if (!a) continue;
    let garde = avant.conference[L.id] && avant.conference[L.id].pad;
    if (!garde) {
      garde = a.pad;
      // une ligne nouvelle dans la conférence : est-ce une proposition de la boîte qu'on place dans une page ?
      const s = platir(a.sujet);
      if (!amorce && !a.id && s.length >= 6) {
        let mieux = null;
        for (const r of Object.values(registre.boite)) {
          if (dejaPris.has(r.pad)) continue;
          const t = platir(r.texte);
          if (t === s || t.startsWith(s + ' ') || (t.includes(s) && s.length >= 12)) { if (!mieux || r.vu > mieux.vu) mieux = r; }
        }
        if (mieux) garde = mieux.pad;
      }
    }
    registre.conference[L.id] = { pad: garde, texte: l, vu: maintenant };
    if (garde !== a.pad) corr.conference[l] = garde;
  }
  for (const [id, r] of Object.entries(avant.conference)) if (!registre.conference[id] && r.vu && maintenant - r.vu < 15 * 864e5) registre.conference[id] = r;
} else { registre.conference = avant.conference; Object.assign(corr.conference, (ancien.corr || {}).conference); }

const numeros = chemin ? depuisChemin(chemin) : lireConference(conference);
ajouterPropositions(numeros, boite);
const noms = [...new Set(numeros.flatMap((n) => [...n.pages, ...(n.propositions ? [n.propositions] : [])].flatMap((p) => p.articles.map((a) => a.pad))))];
const pads = {};
for (const nom of noms) {
  try { pads[nom] = await exporter(nom); }
  catch (e) { console.warn(e.message); if (nom in (ancien.pads || {})) pads[nom] = ancien.pads[nom]; }
}
/* Lignes effacées dont le pad a du texte : le rédacteur en chef les voit dans sa vue, pour ne rien perdre.
 * anciens.json : les textes perdus avant ce suivi (jusqu'à la date indiquée). 3 pads relus au plus par passage. */
const effaces = [], dejaLus = new Map((ancien.effaces || []).map((e) => [e.pad, e]));
const visibles = new Set([...noms, ...((chemin && chemin.corbeille) || []).map((c) => c.article.pad)]);
let anciens = []; try { anciens = JSON.parse(fs.readFileSync(new URL('./anciens.json', import.meta.url), 'utf8')); } catch (e) { /* aucun */ }
const candidats = [
  ...['boite', 'conference'].flatMap((src) => Object.values(registre[src]).filter((r) => r.vu && r.vu < maintenant).map((r) => ({ ...r, source: src === 'boite' ? 'boîte à sujets' : 'conférence' }))),
  ...anciens.filter((a) => maintenant < Date.parse(a.jusque)).map((a) => ({ pad: a.pad, texte: a.ligne, vu: Date.parse(a.depuis), source: 'boîte à sujets' })),
];
let relus = 0;
for (const r of candidats) {
  if (visibles.has(r.pad) || effaces.some((e) => e.pad === r.pad)) continue;
  let texte = (dejaLus.get(r.pad) || {}).texte;
  if (texte == null) { if (relus >= 3) continue; relus++; try { texte = await exporter(r.pad); } catch (e) { continue; } }
  if (!vide(texte)) effaces.push({ pad: r.pad, ligne: r.texte, source: r.source, depuis: r.vu, texte });
}
fs.writeFileSync(process.argv[3] || 'cache.json', JSON.stringify({ lu: new Date().toISOString(), conference, boite, formulaire, chemin, versionChemin, retirees, corr, registre, pads, effaces }));
// l'historique complet de la boîte et de la conférence, pour la sauvegarde du jour
if (process.env.HISTOIRES) { fs.mkdirSync(process.env.HISTOIRES, { recursive: true }); for (const [n, h] of [['boite', bt.brut], ['conference', conf.brut]]) if (h) fs.writeFileSync(`${process.env.HISTOIRES}/${n}.etherpad.json`, h); }
console.log(`conférence + ${noms.length} pads lus, ${Object.keys(corr.boite).length + Object.keys(corr.conference).length} lignes retouchées suivies`);
