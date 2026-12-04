import type { DocPage } from "@/@types/docs";

export const useVaultRead: DocPage = {
  slug: "useVaultRead",
  title: "useVaultRead",
  section: "Credentials SDK",
  tocItems: [
    "Fonction",
    "listVcIds",
    "Arguments",
    "Valeur de retour",
    "Exemple",
    "getVc",
    "verifyVc",
    "Notes",
  ],
  content: `
# useVaultRead

Hook pour lire les données du coffre : lister les IDs de credentials, obtenir des credentials, vérifier des credentials.

## Fonction

\`\`\`ts
useVaultRead(): {
  listVcIds: (args: ListVcIdsArgs) => Promise<string[]>;
  getVc: (args: GetVcArgs) => Promise<unknown | null>;
  verifyVc: (args: VerifyVcArgs) => Promise<VaultVerifyVcResponse>;
}
\`\`\`

## listVcIds

Liste les IDs de credentials détenus par un propriétaire.

### Arguments

\`\`\`ts
{
  owner: string;                   // Clé publique Stellar du propriétaire
  contractId?: string;             // Accepté pour compatibilité, ignoré par l'API
}
\`\`\`

### Valeur de retour

- \`Promise<string[]>\` : Tableau d'IDs de credentials

### Exemple

\`\`\`ts
import { useVaultRead } from "@acta-team/credentials";

const { listVcIds } = useVaultRead();

const vcIds = await listVcIds({
  owner: "G..."
});
// vcIds: ["credential-1", "credential-2", ...]
\`\`\`

## getVc

Obtient un credential depuis le coffre.

### Arguments

\`\`\`ts
{
  owner: string;                   // Clé publique Stellar du propriétaire
  vcId: string;                    // Identifiant unique du credential
  contractId?: string;             // Accepté pour compatibilité, ignoré par l'API
}
\`\`\`

### Valeur de retour

- \`Promise<unknown | null>\` : Données du credential ou \`null\` s'il est introuvable

### Exemple

\`\`\`ts
import { useVaultRead } from "@acta-team/credentials";

const { getVc } = useVaultRead();

const vc = await getVc({
  owner: "G...",
  vcId: "credential-123"
});

if (vc) {
  console.log("Credential found:", vc);
} else {
  console.log("Credential not found");
}
\`\`\`

## verifyVc

Vérifie le statut d'un credential dans le coffre.

### Arguments

\`\`\`ts
{
  owner: string;                   // Clé publique Stellar du propriétaire
  vcId: string;                    // Identifiant unique du credential
  contractId?: string;             // Accepté pour compatibilité, ignoré par l'API
}
\`\`\`

### Valeur de retour

\`\`\`ts
Promise<{
  status: "valid" | "revoked" | "invalid" | "unknown";
  since?: string;                  // Date ISO depuis laquelle il est dans cet état (optionnel)
}>
\`\`\`

### Exemple

\`\`\`ts
import { useVaultRead } from "@acta-team/credentials";

const { verifyVc } = useVaultRead();

const verification = await verifyVc({
  owner: "G...",
  vcId: "credential-123"
});

console.log(\`Status: \${verification.status}\`); // "valid", "revoked", "invalid" ou "unknown"
if (verification.since) {
  console.log(\`Since: \${verification.since}\`);
}
\`\`\`

## Notes

- Toutes ces opérations sont **en lecture seule** et n'exigent pas de signer des transactions
- Elles exigent en revanche une clé d'API valide ; \`listVcIds\` et \`getVc\` ne fonctionnent que pour le propriétaire lié à votre clé d'API (l'API applique la propriété), tandis que \`verifyVc\` fonctionne pour n'importe quel propriétaire
- Les méthodes gèrent automatiquement les différents formats de réponse de l'API
- \`getVc\` retourne \`null\` si le credential n'existe pas dans le coffre
- Les hooks lisent toujours le **coffre canonique** du propriétaire. Ils ne prennent pas de \`userSalt\` et l'API ignore \`contractId\`, donc un coffre créé avec un salt non par défaut ne peut pas être lu via le SDK ; appelez directement \`POST /contracts/vault/get-vc\` (ou \`list-vc-ids\`, \`verify-vc\`) avec \`userSalt\`
- \`verifyVc\` retourne le statut on-chain du credential : \`valid\`, \`revoked\` ou \`invalid\`, plus \`unknown\` quand le résultat du contrat ne peut pas être interprété. Le type TypeScript du SDK ne déclare aujourd'hui que \`"valid" | "revoked"\`, gérez donc les autres valeurs de manière défensive
- Ces lectures passent par la pile de rate limit d'écriture de l'API : chaque appel compte aussi dans la limite d'écriture de la clé
    `,
};
