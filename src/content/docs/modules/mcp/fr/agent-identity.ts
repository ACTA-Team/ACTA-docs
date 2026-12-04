import type { DocPage } from "@/@types/docs";

export const agentIdentity: DocPage = {
  slug: "agent-identity",
  title: "Identité pour les agents IA",
  section: "IA",
  tocItems: [
    "Le problème",
    "Les primitives d'ACTA appliquées aux agents",
    "Anatomie d'un credential d'agent",
    "Patterns d'intégration",
    "Considérations de sécurité",
    "Ce qui existe aujourd'hui et ce qui n'existe pas",
  ],
  content: `
# Identité pour les agents IA

À mesure que les agents IA agissent de façon plus autonome (appeler des APIs, déplacer des fonds, dialoguer avec d'autres agents), une question de confiance apparaît : **comment un agent prouve-t-il qui il est, qui l'opère et ce qu'il a le droit de faire ?** ACTA y répond avec les mêmes primitives qu'il utilise pour les personnes et les organisations.

> Cette page est conceptuelle et décrit des patterns. Les primitives qu'elle mentionne (DIDs, coffres, credentials et vérifications de statut on-chain) existent aujourd'hui dans ACTA ; l'emballage propre aux agents est un pattern d'intégration, pas un nouvel endpoint. La section **Ce qui existe aujourd'hui et ce qui n'existe pas**, à la fin, en détaille précisément les limites.

## Le problème

Une clé d'API identifie un client, mais ne dit rien de vérifiable sur l'agent qui se trouve derrière : qui l'a déployé, sous quelle organisation il opère, quel périmètre il a, ou s'il est toujours autorisé. Quand deux agents interagissent, ou quand un service reçoit la requête d'un agent, il faut une preuve **portable et vérifiable**, pas une confiance implicite dans un secret partagé.

## Les primitives d'ACTA appliquées aux agents

- **DID (\`did:stellar\`) :** l'agent obtient son propre identifiant décentralisé, indépendant de toute plateforme. C'est son « qui » vérifiable. Voir [DID](/fr/did-overview).
- **Credentials vérifiables :** l'opérateur (une personne ou une organisation avec son propre \`did:stellar\`) émet des credentials dont le \`credentialSubject.id\` est le DID de l'agent, et qui déclarent son rôle et ses permissions.
- **Coffre :** le credential est écrit dans le coffre du compte Stellar de l'agent, où il peut être lu et révoqué. Voir [useVault](/fr/useVault).

La chaîne de confiance devient : **le \`did:stellar\` de l'opérateur a émis un credential pour le DID de l'agent, et son statut on-chain indique s'il est toujours valable.** À l'émission, ACTA exige que le DID de l'émetteur se résolve et soit contrôlé par le compte qui signe. Au moment de l'usage, un vérificateur consulte le statut avec la route ouverte \`POST /contracts/vault/verify-vc\` ou en lisant le contrat du coffre sur le ledger Stellar.

## Anatomie d'un credential d'agent

Un credential d'agent déclare typiquement :

- **subject :** le DID de l'agent.
- **issuer :** le DID de l'opérateur (la personne ou l'organisation responsable).
- **claims :** rôle ou objectif, périmètre de permissions, limites (par exemple montants ou domaines) et, en option, une date \`validUntil\`.
- **statut :** \`valid\`, \`revoked\` ou \`invalid\` on-chain, vérifiable au moment de l'usage.

Cela transforme « faites confiance à cet agent » en quelque chose de vérifiable : qui se porte garant de lui, ce qu'il peut faire et si c'est toujours vrai. Les dates contenues dans le credential sont des données : ACTA les stocke mais ne les applique pas, donc le vérificateur doit lui-même comparer \`validUntil\` à l'heure actuelle.

## Patterns d'intégration

1. **Onboarding de l'agent :** au déploiement d'un agent, créez son DID et émettez un credential initial depuis le DID de l'opérateur avec le périmètre minimal nécessaire.
2. **Présentation :** l'agent indique au service ou à l'agent avec lequel il interagit où se trouve son credential (adresse propriétaire du coffre et identifiant du credential), ou le partage via un lien de partage. ACTA n'a aujourd'hui ni format de présentation ni preuves dérivées.
3. **Vérification :** le vérificateur consulte le statut on-chain, résout le \`did:stellar\` de l'émetteur et contrôle le périmètre et les dates du credential avant d'agir. Voir [Vérifier des credentials](/fr/verify-credentials).
4. **Rotation et révocation :** si l'agent est compromis ou si son périmètre change, l'opérateur révoque ou réémet. Une révocation est visible pour toute vérification de statut faite après son inscription on-chain.

## Considérations de sécurité

- **Moindre privilège :** émettez le périmètre le plus étroit possible. Préférez la réémission aux credentials de longue durée, et révoquez l'ancien, car une date d'expiration seule n'arrête pas un vérificateur qui ne la contrôle pas.
- **Séparation des clés :** la clé de signature de l'opérateur ne doit jamais vivre dans l'agent. L'agent porte des credentials, pas la capacité d'en émettre.
- **Pas d'autonomie sur les opérations sensibles :** émettre, révoquer ou signer des transactions de valeur doit exiger l'approbation de l'opérateur, et ne pas rester dans la boucle autonome du modèle.
- **Auditabilité :** journalisez quel credential l'agent a présenté pour chaque action importante.

## Ce qui existe aujourd'hui et ce qui n'existe pas

**Disponible aujourd'hui :** DIDs \`did:stellar\` pour les opérateurs et les agents, émission dans le coffre de l'agent avec vérification du DID de l'émetteur, révocation et vérifications de statut ouvertes (\`verify-vc\` ou lecture directe du contrat du coffre).

**Non disponible aujourd'hui :**

- ACTA n'attache pas de preuve cryptographique (signature) au document du credential. L'authenticité vient de l'enregistrement d'émission on-chain et de la vérification du DID de l'émetteur à l'émission, pas d'une signature qu'un vérificateur pourrait contrôler hors ligne.
- Il n'y a pas de présentations vérifiables, de divulgation sélective ni de preuves dérivées.
- Ni le contrat ni l'API n'appliquent les dates d'expiration contenues dans le credential.

Ce sont des patterns d'intégration que vous pouvez construire sur les primitives actuelles, pas des fonctionnalités de la plateforme. Pour commencer, lisez [DID](/fr/did-overview) et [Vérifier des credentials](/fr/verify-credentials), et utilisez les [Recettes de prompts](/fr/ai-prompts) pour que votre assistant vous guide avec la documentation officielle.
  `,
};
