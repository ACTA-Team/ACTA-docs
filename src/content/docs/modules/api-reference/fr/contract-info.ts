import type { DocPage } from "@/@types/docs";

export const contractInfo: DocPage = {
  slug: "api-contract-info",
  title: "Infos du Contrat",
  section: "Référence API",
  tocItems: [
    "Obtenir la version du contrat",
    "Frais",
    "Paramètres de requête",
    "Réponse",
    "Issuer Registry",
  ],
  content: `
# Endpoints d'Infos du Contrat

Endpoints pour récupérer des informations sur les contrats.

## Obtenir la version du contrat

### GET /contracts/version

Renvoie la chaîne de version du contrat de **coffre** d'un propriétaire. Les coffres sont mono-locataires, la version est donc propre à chaque coffre : passez l'\`owner\` afin que la factory puisse résoudre le coffre à interroger. Seul \`owner\` est lu : l'endpoint interroge toujours le coffre **canonique** du propriétaire (sel par défaut), la version d'un coffre avec sel ne peut donc pas être obtenue ici. **Requiert une API key** (\`X-ACTA-Key\`).

**Paramètres de requête :**

- \`owner\` (optionnel) : adresse du propriétaire du coffre (G...) dont vous voulez la version. Sans ce paramètre, l'endpoint renvoie l'identifiant de la factory et une note au lieu d'une version (il n'existe pas de version au niveau de la factory).

**Réponse (avec \`owner\`) :**

\`\`\`json
{
  "version": "0.4.0"
}
\`\`\`

**Réponse (sans \`owner\`) :**

\`\`\`json
{
  "factory_id": "C...",
  "note": "No factory-level version; pass ?owner= for a vault version."
}
\`\`\`

**Exemple :**

\`\`\`bash
curl -H "X-ACTA-Key: your_key" \\
  "https://sandbox-api.acta.build/contracts/version?owner=G..."
\`\`\`

## Frais

Les frais d'émission sont lus **on-chain, uniquement via le \`quote_fee\` de la factory**. Il n'y a pas de paliers de frais par rôle : un seul tarif standard s'applique, avec un tarif personnalisé optionnel par émetteur, tous deux résolus on-chain. Les frais sont payés par l'émetteur au moment de l'émission (mainnet : 1 USDC par credential ; testnet : 5 XLM). L'API n'expose pas d'endpoint de paliers de frais et n'accepte pas de surcharge des frais.

## Paramètres de requête

- **owner** (optionnel) : adresse du propriétaire du coffre (G...) ; omettez-le pour obtenir l'identifiant de la factory au lieu d'une version de coffre

## Réponse

- **version** : chaîne de version du contrat de coffre

## Issuer Registry

L'API expose sept routes pour un contrat optionnel **\`vc-issuer-registry\`**, une liste d'émetteurs de confiance tenue par un admin, avec des métadonnées \`name\`, \`did\` et \`url\`.

> **Non déployé.** Aucun contrat \`vc-issuer-registry\` n'est déployé aujourd'hui sur testnet ni sur mainnet, et l'API ne fournit aucun identifiant de contrat par défaut. Tant qu'un opérateur n'en configure pas un, toutes les routes ci-dessous répondent \`400 contractId_invalid\`. L'émission n'en dépend **pas** : la confiance envers un émetteur s'exprime par coffre (deny / allow) et via \`did:stellar\`.

| Méthode | Chemin | Qui | Rôle |
|---------|--------|-----|------|
| \`POST\` | \`/contracts/issuer-registry/issuer\` | clé admin | Enregistrer un émetteur. Corps : \`issuer\`, \`name\` / \`did\` / \`url\` optionnels, \`sourcePublicKey\` (requis, l'admin du registry) |
| \`PATCH\` | \`/contracts/issuer-registry/issuer/{issuer}/metadata\` | clé admin | Remplacer \`name\` / \`did\` / \`url\` ; conserve \`allowed\`. Corps : champs de métadonnées, \`sourcePublicKey\` (requis) |
| \`PATCH\` | \`/contracts/issuer-registry/issuer/{issuer}/allowed\` | clé admin | Suspendre ou rétablir. Corps : \`allowed\` (booléen), \`sourcePublicKey\` (requis) |
| \`DELETE\` | \`/contracts/issuer-registry/issuer/{issuer}\` | clé admin | Supprimer l'enregistrement. Corps : \`sourcePublicKey\` (requis) |
| \`GET\` | \`/contracts/issuer-registry/issuer/{issuer}\` | toute clé | Renvoie \`{ allowed, name, did, url }\`, ou \`404 issuer_not_found\` |
| \`GET\` | \`/contracts/issuer-registry/issuer/{issuer}/allowed\` | toute clé | Renvoie \`{ allowed }\` ; les émetteurs inconnus renvoient \`false\` |
| \`GET\` | \`/contracts/issuer-registry/status\` | toute clé | Renvoie \`{ admin, version }\` du registry configuré |

Les écritures suivent le flux prepare/submit habituel. Les codes d'erreur sont listés dans [Erreurs](doc:api-errors).
    `,
};
