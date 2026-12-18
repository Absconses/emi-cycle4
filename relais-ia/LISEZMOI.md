# Relais « Explique à l'IA »

Petit serveur qui fait le lien entre la page élève (`embarques/5-1-explique-a-noa/`) et l'IA (Gemini ou Mistral).
Il garde la clé et les consignes données à l'IA : l'élève ne voit ni l'une ni les autres.

## Ce qu'il fait

- reçoit la discussion de l'élève, vérifie qu'elle vient du site (`https://absconses.github.io`) ;
- borne la discussion : 14 réponses de l'élève au plus, 600 caractères par réponse, 40 demandes par
  poste et par tranche de 10 minutes ;
- ajoute les consignes de Noa (fichier `livres.js`) et appelle Gemini (ou Mistral) ;
- renvoie la réplique de Noa et la grille (0 pas abordé, 1 flou, 2 bien expliqué) ;
- en fin de discussion, renvoie le bilan (réussites, à retravailler, meilleure phrase de l'élève).

Rien n'est enregistré par le relais.

## Mise en route (une fois)

### 1. La clé d'IA

**Gemini (gratuit, choix retenu le 18/12/2026).** Ouvrir <https://aistudio.google.com/apikey>, *Create API key*,
copier la clé. Variable Vercel : `GEMINI_API_KEY`. L'offre gratuite a un plafond (de l'ordre de 15 demandes
par minute) et Google peut utiliser les échanges pour améliorer ses modèles : à dire aux familles.

**Mistral (payant).** Depuis fin novembre 2026, l'API de Mistral n'est plus gratuite (erreur 402
« You need a subscription ») : il faut des crédits *Pay-as-you-go*. Variable Vercel : `MISTRAL_API_KEY`.
Si les deux clés existent, Gemini passe en premier.

### 2. Le relais sur Vercel (gratuit)

1. Ouvrir <https://vercel.com/new>, se connecter avec GitHub.
2. Importer le dépôt **Absconses/emi-cycle4**.
3. **Root Directory** : cliquer sur *Edit* et choisir `relais-ia`. Framework : *Other*.
4. **Environment Variables** : nom `GEMINI_API_KEY` (ou `MISTRAL_API_KEY`), valeur = la clé copiée.
5. **Deploy**. Vercel donne une adresse du type `https://emi-cycle4-xxxx.vercel.app`.
6. Vérifier : ouvrir `https://<adresse>/api/explique` doit afficher `{"ok":true,"cle":true}`.

Il reste à écrire l'adresse `https://<adresse>/api/explique` dans la constante `RELAIS` de la page élève.
Avant cela, on peut essayer en ajoutant `?relais=https://<adresse>/api/explique` à l'adresse de la page.

### Réglages facultatifs (variables Vercel)

- `ORIGINES` : sites autorisés, séparés par des virgules (par défaut `https://absconses.github.io`).
- `MODELE` : autre modèle (par défaut `gemini-flash-lite-latest`, puis `gemini-flash-latest` ; `mistral-small-latest` pour Mistral).

## Avant la classe

- Accord du chef d'établissement et information des familles (les réponses partent chez Google, sans
  nom ; sur l'offre gratuite, elles peuvent servir à améliorer ses modèles).
- L'offre gratuite a un plafond de requêtes par seconde : une classe entière qui envoie en même temps peut
  voir « Noa a besoin d'une pause ». La page garde la réponse de l'élève, il suffit de renvoyer.

## Ajouter un livre

Copier le bloc `'5-1'` de `livres.js` sous un nouvel identifiant (ex. `'4-1'`), changer le but et les
critères, puis copier la page élève en changeant `LIVRE`, `CRITERES` et la phrase d'ouverture.
