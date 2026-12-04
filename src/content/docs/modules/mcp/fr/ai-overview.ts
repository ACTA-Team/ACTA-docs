import type { DocPage } from "@/@types/docs";

export const aiOverview: DocPage = {
  slug: "ai-overview",
  title: "Aperçu de l'IA",
  section: "IA",
  tocItems: [
    "Deux façons d'utiliser l'IA avec ACTA",
    "L'IA au-dessus d'ACTA",
    "Des credentials pour les agents",
    "Contenu de cette section",
    "Principes de sécurité",
  ],
  content: `
# L'IA chez ACTA

Cette section rassemble tout ce qui concerne l'intelligence artificielle et ACTA : comment connecter des assistants IA à la documentation et aux APIs d'ACTA, et comment utiliser les credentials vérifiables comme couche de confiance pour les agents IA.

## Deux façons d'utiliser l'IA avec ACTA

Il y a deux axes distincts, et il est utile de les garder séparés :

1. **L'IA au-dessus d'ACTA.** Vous utilisez un assistant (Claude, Cursor, VS Code, Windsurf ou un autre) pour construire plus vite sur ACTA : demander comment fonctionne le SDK, générer des extraits de code, comprendre des erreurs ou vérifier des credentials via des outils.
2. **Des credentials pour les agents.** Vous utilisez ACTA pour donner aux agents IA leur propre identité et des credentials vérifiables, afin qu'ils puissent prouver qui ils sont, quelles permissions ils ont et qui les opère.

## L'IA au-dessus d'ACTA

Le point d'entrée est le **serveur MCP de documentation** (\`@acta-team/docs-mcp\`), qui expose la documentation officielle et à jour d'ACTA à tout client parlant le [Model Context Protocol](https://modelcontextprotocol.io). Avec lui, l'assistant répond aux questions sur ACTA à partir de sources réelles plutôt que de connaissances génériques du modèle.

En plus, vous pouvez donner à un modèle des **outils en lecture seule** contre l'API ACTA (par exemple, vérifier un credential) via le function calling. L'émission, la signature et l'accès aux wallets ne doivent jamais être laissés au modèle de manière autonome.

## Des credentials pour les agents

Les mêmes primitives qu'ACTA offre aux personnes et aux organisations (DIDs \`did:stellar\`, coffres et credentials vérifiables) s'appliquent aux agents IA. Un agent peut avoir son propre DID, porter des credentials qui déclarent son opérateur et ses permissions, et que d'autres services ou agents peuvent vérifier.

Voir [Identité pour les agents IA](/fr/agent-identity) pour le détail conceptuel et les patterns d'intégration.

## Contenu de cette section

- **[Agent Skills](/fr/agent-skills) :** la skill ACTA installable qui apprend aux agents de codage le SDK, l'API et le modèle de sécurité.
- **[MCP](/fr/mcp) :** le serveur de documentation en lecture seule, la configuration par client (Claude, Cursor, VS Code, Windsurf) et le dépannage.
- **[Recettes de prompts](/fr/ai-prompts) :** des exemples concrets pour tirer le meilleur parti du MCP.
- **[Identité pour les agents IA](/fr/agent-identity) :** les credentials vérifiables appliqués aux agents.

## Principes de sécurité

- Le MCP de documentation est en **lecture seule** : il n'émet pas de credentials, ne signe pas de transactions et n'accède pas aux wallets.
- Quand vous exposez des outils d'API à un modèle, limitez-les aux opérations de lecture, sauf si un humain approuve chaque action sensible.
- Ne considérez une source de contexte configurable (par exemple \`ACTA_DOCS_MCP_DATA_URL\`) comme fiable que si vous en contrôlez l'origine.
  `,
};
