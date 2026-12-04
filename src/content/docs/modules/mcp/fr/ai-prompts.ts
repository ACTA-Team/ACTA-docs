import type { DocPage } from "@/@types/docs";

export const aiPrompts: DocPage = {
  slug: "ai-prompts",
  title: "Recettes de prompts",
  section: "IA",
  tocItems: [
    "Comment utiliser ces recettes",
    "Comprendre ACTA",
    "Intégrer le SDK",
    "Travailler avec l'API",
    "Déboguer des erreurs",
    "DID et identité",
    "Conseils pour de meilleures réponses",
  ],
  content: `
# Recettes de prompts

Avec le serveur MCP de documentation connecté ([voir MCP](/fr/mcp)), votre assistant peut répondre aux questions sur ACTA à partir de la documentation officielle. Voici des recettes prêtes à l'emploi, regroupées par tâche.

## Comment utiliser ces recettes

Collez le prompt dans votre assistant et adaptez-le à votre cas. Quand le MCP est actif, le modèle appellera \`search_acta_docs\` ou \`read_acta_doc\` pour répondre à partir de sources réelles plutôt que de connaissances génériques.

## Comprendre ACTA

> Explique en 5 lignes ce qu'est ACTA et en quoi un credential diffère d'un coffre. Utilise la documentation officielle.

> Quelle est l'architecture d'ACTA ? Résume les composants principaux et leurs relations.

## Intégrer le SDK

> Montre-moi le code minimal pour émettre un credential avec le SDK ACTA. Inclus les imports et explique chaque étape.

> Quelle est la différence entre \`useVault\` et \`useVaultRead\` ? Donne-moi un exemple de chacun.

> Génère un composant React qui vérifie un credential avec le SDK ACTA.

## Travailler avec l'API

> Liste les endpoints de l'API ACTA pour les opérations de coffre et explique lesquels sont en lecture et lesquels sont en écriture.

> Comment obtenir et utiliser une clé d'API ACTA ? Montre-moi un exemple de requête authentifiée avec \`curl\`.

> Explique le flux du coffre sponsorisé et quand je devrais l'utiliser.

## Déboguer des erreurs

> J'obtiens cette erreur de contrat ACTA : <colle le code ou le message>. Que signifie-t-elle et comment la corriger selon la documentation ?

> Ma requête API a renvoyé <colle la réponse>. Explique l'erreur et l'étape suivante.

## DID et identité

> Qu'est-ce que \`did:stellar\` dans ACTA et comment un DID est-il enregistré et résolu ? Résume à partir de la documentation officielle.

> Montre-moi comment utiliser la bibliothèque TypeScript DID d'ACTA pour résoudre un DID.

## Conseils pour de meilleures réponses

- Demandez explicitement d'utiliser la documentation officielle (« selon la documentation d'ACTA »).
- Donnez du contexte sur votre stack (framework, langage) pour obtenir des extraits applicables.
- Pour déboguer, collez l'erreur ou le code exact afin que le modèle puisse le croiser avec la page des erreurs.
- Si une réponse semble générique, demandez-lui de citer la page de documentation utilisée.
  `,
};
