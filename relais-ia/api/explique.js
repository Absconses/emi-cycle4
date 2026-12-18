// Relais « Explique à l'IA » : reçoit la conversation depuis la page de l'élève,
// ajoute les consignes (gardées ici), appelle Mistral avec la clé cachée, renvoie la réplique.
//
// Variables d'environnement (réglées dans Vercel, jamais dans le code) :
//   GEMINI_API_KEY    clé de Google AI Studio (utilisée en priorité si elle existe)
//   MISTRAL_API_KEY   ou clé de Mistral (API payante depuis fin 2026)
//   ORIGINES          adresses autorisées, séparées par des virgules
//                     (par défaut : https://absconses.github.io)
//   MODELE            modèle (par défaut : gemini-flash-lite-latest, ou mistral-small-latest)

import { LIVRES, consignes, consignesBilan } from '../livres.js';

const MAX_TOURS = 14;          // répliques de l'élève par conversation
const MAX_CARACTERES = 600;    // par réplique de l'élève
const MAX_REQ_PAR_IP = 40;     // par tranche de 10 minutes (frein simple, par instance)
const compteurs = new Map();

function origineAutorisee(origine) {
  const liste = (process.env.ORIGINES || 'https://absconses.github.io')
    .split(',').map((s) => s.trim()).filter(Boolean);
  return liste.includes(origine);
}

function trop(ip) {
  const maintenant = Date.now();
  const fenetre = 10 * 60 * 1000;
  const c = compteurs.get(ip);
  if (!c || maintenant - c.debut > fenetre) { compteurs.set(ip, { debut: maintenant, n: 1 }); return false; }
  c.n += 1;
  return c.n > MAX_REQ_PAR_IP;
}

// Garde seulement une conversation propre : rôles alternés, textes courts, nombre de tours borné.
function nettoyer(messages) {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_TOURS * 2) return null;
  const propre = [];
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return null;
    const texte = m.content.trim().slice(0, m.role === 'user' ? MAX_CARACTERES : 1000);
    if (!texte) return null;
    propre.push({ role: m.role, content: texte });
  }
  return propre;
}

function bornerCriteres(livre, brut) {
  const out = {};
  for (const c of livre.criteres) {
    const v = Number(brut && brut[c.id]);
    out[c.id] = v >= 2 ? 2 : v >= 1 ? 1 : 0;
  }
  return out;
}

async function appelerMistral(systeme, messages, maxTokens) {
  const r = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`
    },
    body: JSON.stringify({
      model: (process.env.MODELE && !process.env.MODELE.startsWith('gemini')) ? process.env.MODELE : 'mistral-small-latest',
      messages: [{ role: 'system', content: systeme }, ...messages],
      temperature: 0.5,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
      safe_prompt: true
    })
  });
  if (!r.ok) {
    // le détail va dans les journaux de Vercel (jamais la clé)
    console.error('Mistral', r.status, (await r.text().catch(() => '')).slice(0, 500));
    const e = new Error(`Mistral ${r.status}`);
    e.statut = r.status;
    throw e;
  }
  const d = await r.json();
  return lireJSON(String(d.choices?.[0]?.message?.content || ''));
}

function lireJSON(texte) {
  try {
    return JSON.parse(texte);
  } catch {
    // le modèle a parfois entouré le JSON de texte : on garde l'objet
    const m = String(texte).match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]);
    console.error('Réponse non JSON', String(texte).slice(0, 300));
    throw new Error('json');
  }
}

// Gemini : les rôles s'appellent user / model, et la discussion doit commencer par l'élève.
async function appelerGemini(systeme, messages, maxTokens) {
  const contents = messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  if (contents[0].role !== 'user') contents.unshift({ role: 'user', parts: [{ text: '(L\u2019élève ouvre la discussion.)' }] });
  const modeles = [...new Set([process.env.MODELE, 'gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-flash-lite-latest'].filter(Boolean))];
  modeles.push('gemini-flash-lite-latest');   // une seconde chance au modèle léger, souvent surchargé un instant
  let derniere;
  for (const modele of modeles) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modele}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systeme }] },
        contents,
        generationConfig: { temperature: 0.5, maxOutputTokens: maxTokens * 4, responseMimeType: 'application/json' }
      })
    });
    // modèle introuvable ou surchargé : on essaie le suivant
    if (r.status === 404 || r.status === 500 || r.status === 503) {
      derniere = r; console.error('Modèle indisponible', modele, r.status); continue;
    }
    if (!r.ok) {
      console.error('Gemini', modele, r.status, (await r.text().catch(() => '')).slice(0, 500));
      const e = new Error(`Gemini ${r.status}`);
      e.statut = r.status;
      throw e;
    }
    const d = await r.json();
    const parts = d.candidates?.[0]?.content?.parts || [];
    const texte = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    if (!texte) { console.error('Réponse vide', JSON.stringify(d).slice(0, 300)); throw new Error('vide'); }
    return lireJSON(texte);
  }
  const e = new Error('Gemini indisponible'); e.statut = derniere ? derniere.status : 500; throw e;
}

function appelerIA(systeme, messages, maxTokens) {
  return process.env.GEMINI_API_KEY
    ? appelerGemini(systeme, messages, maxTokens)
    : appelerMistral(systeme, messages, maxTokens);
}

export default async function handler(req, res) {
  const origine = req.headers.origin || '';
  if (origineAutorisee(origine)) {
    res.setHeader('Access-Control-Allow-Origin', origine);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return res.status(200).json({ ok: true, cle: Boolean(process.env.GEMINI_API_KEY || process.env.MISTRAL_API_KEY), ia: process.env.GEMINI_API_KEY ? 'gemini' : 'mistral' });
  if (req.method !== 'POST') return res.status(405).json({ erreur: 'méthode' });
  if (!origineAutorisee(origine)) return res.status(403).json({ erreur: 'origine' });
  if (!process.env.GEMINI_API_KEY && !process.env.MISTRAL_API_KEY) return res.status(503).json({ erreur: 'cle_absente' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'inconnue';
  if (trop(ip)) return res.status(429).json({ erreur: 'trop_de_demandes' });

  const corps = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const livre = LIVRES[corps.livre];
  if (!livre) return res.status(400).json({ erreur: 'livre' });
  const messages = nettoyer(corps.messages);
  if (!messages) return res.status(400).json({ erreur: 'conversation' });

  try {
    if (corps.mode === 'bilan') {
      const transcription = messages
        .map((m) => `${m.role === 'user' ? 'ÉLÈVE' : 'NOA'} : ${m.content}`).join('\n');
      const b = await appelerIA(consignesBilan(livre), [{ role: 'user', content: transcription }], 500);
      return res.status(200).json({
        criteres: bornerCriteres(livre, b.criteres),
        reussites: String(b.reussites || '').slice(0, 600),
        a_retravailler: String(b.a_retravailler || '').slice(0, 600),
        phrase_cle: String(b.phrase_cle || '').slice(0, 400)
      });
    }
    if (messages[messages.length - 1].role !== 'user') return res.status(400).json({ erreur: 'conversation' });
    const nbEleve = messages.filter((m) => m.role === 'user').length;
    const r = await appelerIA(consignes(livre), messages, 300);
    return res.status(200).json({
      message: String(r.message || '').slice(0, 600),
      criteres: bornerCriteres(livre, r.criteres),
      dernierTour: nbEleve >= MAX_TOURS
    });
  } catch (e) {
    if (!e.statut) console.error('Erreur relais', e.message);
    const statut = e.statut === 429 ? 429 : 502;
    return res.status(statut).json({ erreur: statut === 429 ? 'quota' : 'ia_indisponible' });
  }
}
