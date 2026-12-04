import type { DocPage } from "@/@types/docs";

export const mcp: DocPage = {
  slug: "mcp",
  title: "MCP",
  section: "MCP",
  tocItems: [
    "Ce que c'est",
    "Prérequis",
    "Installation rapide",
    "Claude Desktop",
    "Claude Code",
    "Cursor",
    "VS Code",
    "Windsurf",
    "Vérifier la connexion",
    "Mises à jour de la documentation",
    "Configuration avancée",
    "Outils disponibles",
    "Ressources disponibles",
    "Dépannage",
    "Quand utiliser ce MCP",
  ],
  content: `
# MCP

**MCP** (package npm \`@acta-team/docs-mcp\`) est un serveur [Model Context Protocol (MCP)](https://modelcontextprotocol.io) en lecture seule. Les clients compatibles MCP - par exemple Claude, Cursor ou d'autres assistants qui prennent en charge MCP - peuvent interroger la **documentation officielle d'ACTA** à travers lui.

Utilisez-le quand vous voulez qu'un assistant réponde à des questions sur ACTA avec une documentation **publique, officielle et à jour**, et non avec les seules connaissances générales du modèle.

## Ce que c'est

Le package est \`@acta-team/docs-mcp\`.

Il fournit un accès en lecture à la documentation publique d'ACTA. Il n'exige pas de clé d'API.

Ce serveur MCP :

- N'effectue pas d'actions dans ACTA.
- N'émet pas de credentials.
- Ne signe pas de transactions.
- N'accède pas aux wallets.
- N'interroge pas de données privées.
- Ne modifie pas les smart contracts.
- Fournit uniquement un accès en lecture à la documentation publique d'ACTA.

## Prérequis

- **Node.js 18 ou plus récent** dans le PATH (\`npx\` est inclus).
- Un accès réseau sortant vers \`https://docs.acta.build\` pour récupérer la documentation la plus récente. Sans cet accès, voir le mode hors ligne dans Configuration avancée.

## Installation rapide

Exécutez le serveur directement avec \`npx\` :

\`\`\`bash
npx -y @acta-team/docs-mcp
\`\`\`

La plupart des utilisateurs devraient utiliser cette commande sans modifications. Tous les clients ci-dessous exécutent la même commande ; seul l'emplacement de la configuration change.

## Claude Desktop

Modifiez le fichier de configuration :

- **macOS :** \`~/Library/Application Support/Claude/claude_desktop_config.json\`
- **Windows :** \`%APPDATA%\\Claude\\claude_desktop_config.json\`

\`\`\`json
{
  "mcpServers": {
    "acta-docs": {
      "command": "npx",
      "args": ["-y", "@acta-team/docs-mcp"]
    }
  }
}
\`\`\`

Enregistrez et redémarrez Claude Desktop.

## Claude Code

Depuis le terminal, à la racine de votre projet :

\`\`\`bash
claude mcp add acta-docs -- npx -y @acta-team/docs-mcp
\`\`\`

Vérifiez l'enregistrement avec \`claude mcp list\`.

## Cursor

Créez \`.cursor/mcp.json\` dans votre projet (ou le fichier MCP global de Cursor) :

\`\`\`json
{
  "mcpServers": {
    "acta-docs": {
      "command": "npx",
      "args": ["-y", "@acta-team/docs-mcp"]
    }
  }
}
\`\`\`

Ouvrez **Settings > MCP** et vérifiez que \`acta-docs\` apparaît comme actif.

## VS Code

Créez \`.mcp.json\` à la racine du workspace (pris en charge par Copilot Chat en mode agent) :

\`\`\`json
{
  "servers": {
    "acta-docs": {
      "command": "npx",
      "args": ["-y", "@acta-team/docs-mcp"]
    }
  }
}
\`\`\`

## Windsurf

Modifiez \`~/.codeium/windsurf/mcp_config.json\` :

\`\`\`json
{
  "mcpServers": {
    "acta-docs": {
      "command": "npx",
      "args": ["-y", "@acta-team/docs-mcp"]
    }
  }
}
\`\`\`

Rechargez les serveurs MCP depuis le panneau Cascade.

## Vérifier la connexion

Une fois le serveur connecté, posez à l'assistant une question à laquelle il ne peut répondre qu'à partir de la documentation, par exemple :

> Liste les pages de documentation ACTA disponibles.

Vous devriez le voir appeler l'outil \`list_acta_docs\`. S'il répond de manière générique sans appeler d'outil, consultez le dépannage ci-dessous.

## Mises à jour de la documentation

Au démarrage, le serveur charge la documentation la plus récente depuis :

\`\`\`text
https://docs.acta.build/api/mcp/docs-data
\`\`\`

Si la documentation d'ACTA change, vous n'avez normalement **pas** besoin de mettre à jour le package npm. Il suffit de **redémarrer ou recharger** le client MCP pour que le processus serveur charge la documentation mise à jour.

De **nouvelles versions npm** ne sont nécessaires que lorsque le **code** du serveur MCP change. Si l'endpoint distant échoue, le serveur utilise la copie de la documentation **embarquée** dans le package npm.

## Configuration avancée

- **\`ACTA_DOCS_MCP_OFFLINE=1\` :** ignore le téléchargement distant et utilise uniquement la documentation embarquée dans le package.
- **\`ACTA_DOCS_MCP_DATA_URL\` :** utilise une autre URL distante pour le JSON de documentation.

N'utilisez \`ACTA_DOCS_MCP_DATA_URL\` que si vous faites entièrement confiance à la source configurée. Le client IA utilisera ce contenu comme contexte pour répondre aux questions sur ACTA.

## Outils disponibles

- **\`list_acta_docs\` :** liste les pages de documentation disponibles.
- **\`read_acta_doc\` :** lit une page spécifique à partir de son \`slug\` et de sa locale.
- **\`search_acta_docs\` :** recherche du contenu dans la documentation d'ACTA.

## Ressources disponibles

Les pages de documentation sont exposées avec ce format d'URI :

\`\`\`text
acta-docs://{locale}/{slug}
\`\`\`

Locales actuellement prises en charge :

- \`en\`
- \`es\`
- \`fr\`

## Dépannage

- **\`npx\` ou \`node\` introuvable :** installez Node.js 18+ et vérifiez qu'il est dans le PATH de l'environnement où le client s'exécute. Sous Windows, redémarrez le client après avoir installé Node.
- **Le serveur n'apparaît pas :** vérifiez que le JSON est valide (pas de virgules finales) et redémarrez ou rechargez complètement le client.
- **Pas de réseau ou proxy d'entreprise :** utilisez \`ACTA_DOCS_MCP_OFFLINE=1\` pour servir la documentation embarquée, ou pointez \`ACTA_DOCS_MCP_DATA_URL\` vers une copie interne de confiance.
- **Documentation obsolète :** le serveur charge la documentation au démarrage. Redémarrez ou rechargez le client pour la récupérer à nouveau ; il n'est généralement pas nécessaire de mettre à jour le package npm.
- **Premier lancement lent :** la première exécution de \`npx\` télécharge le package. Les exécutions suivantes utilisent le cache.

## Quand utiliser ce MCP

Utilisez ce MCP pour poser des questions sur :

- Ce qu'est ACTA.
- Le fonctionnement de l'émission et de la vérification de credentials.
- Comment s'intégrer avec l'API ou le SDK d'ACTA.
- Le fonctionnement de l'architecture documentée d'ACTA.
- Les endpoints, flux ou concepts expliqués dans la documentation officielle.

Ce MCP est conçu pour la documentation et le support technique. Il ne remplace pas une intégration directe avec l'API ACTA.
  `,
};
