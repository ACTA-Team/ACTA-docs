import type { DocPage } from "@/@types/docs";

export const overview: DocPage = {
  slug: "sdk-overview",
  title: "Aperçu",
  section: "Credentials SDK",
  tocItems: [
    "Installation",
    "Architecture",
    "Exports",
    "Provider (ActaConfig)",
    "Variables d'environnement",
    "Accéder au client",
    "Résumé des hooks",
    "Identité de l'émetteur (auto-onboarding)",
    "Gestion des erreurs",
    "sponsoredVault",
    "DID sponsorisé (testnet)",
    "Endpoints sans wrapper SDK",
    "Méthodes dépréciées",
  ],
  content: `
# Aperçu du Credentials SDK

Package de production : **\`@acta-team/credentials\`** (installation avec npm / pnpm / yarn). **\`@acta-team/acta-sdk\`** est un ancien nom qui n'est pas publié sur npm ; si vous le voyez dans d'anciens contenus, installez \`@acta-team/credentials\`. Le package fournit le composant React **\`ActaConfig\`** monte un **\`ActaClient\`** dans le contexte, exposé via **\`useActaClient()\`**, plus des hooks pour les lectures/écritures de coffre et l'émission/révocation de credentials. Le réseau provient de **\`baseURL\`** : un hôte contenant \`mainnet\` ou \`production\` est mainnet, tout autre est testnet.

## Installation

\`\`\`bash
npm install @acta-team/credentials
\`\`\`

## Architecture

Les coffres sont **single-tenant** : chaque propriétaire possède son propre contrat \`vc-vault\`, déployé de manière déterministe par une unique \`vc-vault-factory\` par réseau. L'API et le SDK dérivent l'adresse du coffre d'un propriétaire à partir de \`(factory, owner, userSalt)\` ; le \`userSalt\` par défaut est composé de 32 octets à zéro, ce qui donne un coffre canonique par propriétaire. Passez un \`userSalt\` non par défaut sur les appels create/read/issue pour sélectionner un coffre supplémentaire pour le même propriétaire.

L'émission est **ouverte par défaut** (refus par exception) : les propriétaires bloquent des émetteurs avec \`denyIssuer\` et les débloquent avec \`allowIssuer\`. L'émetteur doit être un \`did:stellar\` enregistré et résoluble ; les adresses de wallet brutes et \`did:pkh\` ne sont plus acceptés comme DID d'émetteur.

## Exports

- **\`ActaConfig\`** : Provider - \`baseURL\` obligatoire ; \`apiKey\` explicite optionnelle.
- **\`useActaClient\`** : Retourne l'\`ActaClient\` contextuel (doit être rendu sous \`ActaConfig\`).
- **Hooks** : \`useVault\`, \`useCredential\`, \`useVaultRead\`, \`useSponsoredDid\`.
- **\`ActaClient\`** : méthodes client directes, dont \`getHealth\`, \`getConfig\` (cache ~5 min, \`clearConfigCache()\` pour réinitialiser), \`vaultSetDid\`, \`vaultSetNewOwner\`, \`vaultPush\`, \`sponsoredVaultCreate\` (voir **sponsoredVault**), \`registerSponsoredDid\` et \`supportsSponsoredDidRegistration\` (voir **DID sponsorisé (testnet)**).
- **Erreurs** : \`ActaApiError\` et \`normalizeError\` (voir **Gestion des erreurs**).
- **Identité** : \`getOrCreateIssuerIdentity\` / \`getIssuerIdentity\` sur le client, la classe \`IssuerIdentityProvider\`, des utilitaires de stockage (\`IndexedDbIssuerIdentityStorage\`, \`InMemoryIssuerIdentityStorage\`, \`autoSelectStorage\`, \`isIndexedDbAvailable\`) et \`EphemeralIssuerStorageError\`.
- **Utilitaires de DID sponsorisé** : \`generateSponsoredDid\`, \`generateSponsoredDidKeys\`, \`buildSponsoredDidRecord\`.
- **URLs** : \`mainNet\` (\`https://production-api.acta.build\`) et \`testNet\` (\`https://sandbox-api.acta.build\`). Toute chaîne \`baseURL\` personnalisée est aussi acceptée (staging, localhost) ; elle est traitée comme testnet sauf si l'hôte contient \`mainnet\` ou \`production\`.
- **Exports de sous-chemins** : \`@acta-team/credentials/types\` et \`@acta-team/credentials/hooks\`. Le package fournit ESM et CJS avec des déclarations TypeScript ; \`ActaConfig\` est un composant client (\`"use client"\`), compatible avec l'App Router de Next.js.

## Provider (\`ActaConfig\`)

\`\`\`tsx
import { ActaConfig, mainNet } from "@acta-team/credentials";

export function App() {
  return (
    <ActaConfig baseURL={mainNet}>
      {/* votre application */}
    </ActaConfig>
  );
}
\`\`\`

Passez **\`apiKey\`** au provider si vous ne souhaitez pas dépendre de la résolution via les variables d'environnement.

## Variables d'environnement

La bibliothèque résout une clé d'API dans cet ordre, sauf si vous passez \`apiKey\` sur \`ActaConfig\` :

- Spécifique au réseau : \`ACTA_API_KEY_MAINNET\`, \`ACTA_API_KEY_TESTNET\`
- Repli pour les deux réseaux : \`ACTA_API_KEY\`

La clé est jointe en tant qu'en-tête **\`X-ACTA-Key\`** sur les requêtes sortantes.

## Accéder au client

\`\`\`ts
import { useActaClient } from "@acta-team/credentials";

const client = useActaClient();
const config = await client.getConfig();
// config: { rpcUrl, networkPassphrase, networkType, factoryContractId, vaultWasmHash,
//           didStellarRegistryId, didStellarRegistryVersion, didRegisterSponsoredSupported, actaContractId }
// actaContractId est un alias de rétrocompatibilité de factoryContractId
\`\`\`

## Résumé des hooks

- **\`useVault\`** - \`createVault\`, \`denyIssuer\`, \`allowIssuer\` (plus des alias de rétrocompatibilité : \`authorizeIssuer\` ≙ allow, \`revokeIssuer\` ≙ deny).
- **\`useCredential\`** - \`issue\`, \`revoke\`.
- **\`useVaultRead\`** - \`listVcIds\`, \`getVc\`, \`verifyVc\`.
- **\`useSponsoredDid\`** - \`isSupported\`, \`generateKeys\`, \`generateDid\`, \`registerSponsored\` (testnet uniquement).

\`userSalt\` est un argument optionnel sur les appels d'écriture de coffre et d'émission (\`createVault\`, \`denyIssuer\`, \`allowIssuer\`, \`issue\`, \`revoke\`) ; omettez-le pour utiliser le coffre canonique du propriétaire. Les hooks \`useVaultRead\` ciblent toujours le coffre canonique.

## Identité de l'émetteur (auto-onboarding)

Le SDK est responsable de l'onboarding du DID d'émetteur : quand \`issue\` est appelé sans \`issuerDid\`, le client appelle de manière transparente \`getOrCreateIssuerIdentity({ controller, signTransaction })\` - il génère une clé Ed25519, crée un \`did:stellar\`, l'enregistre sur la chaîne (une signature de wallet, la première fois uniquement) et persiste l'identité.

- **Navigateur** : les identités persistent dans IndexedDB, avec la clé privée chiffrée au repos.
- **Node / serveur** : il n'y a pas de stockage durable par défaut. Depuis le SDK 1.1.9, enregistrer un nouveau DID d'émetteur sans \`storage\` configuré lève **\`EphemeralIssuerStorageError\`** (\`code: "ephemeral_issuer_storage"\`) avant toute signature ou tout envoi. Passez un \`IssuerIdentityStorage\` persistant (base de données, KMS, fichier chiffré) dans \`ActaClientIdentityOptions\`, ou \`allowEphemeralStorage: true\` pour les tests et scripts jetables qui acceptent un nouveau DID à chaque redémarrage.

\`\`\`ts
const client = new ActaClient(testNet, apiKey, { storage: myStorage });
// ou, pour les tests uniquement :
const scratch = new ActaClient(testNet, apiKey, { allowEphemeralStorage: true });
\`\`\`

## Gestion des erreurs

Toute requête client qui échoue est rejetée avec une **\`ActaApiError\`** (\`status\`, \`code\`, \`requestId?\`, \`isTimeout\`, \`isNetworkError\`, \`details?\`). Chaque requête expire après 30 secondes par défaut (modifiable avec l'option \`timeoutMs\`). Utilisez l'export \`normalizeError(err)\` pour convertir les erreurs inconnues en \`ActaApiError\`.

## sponsoredVault

\`ActaClient.sponsoredVaultCreate\` prépare/soumet le \`deploy_sponsored\` de la factory quand un **sponsor** paie ou signe la création du coffre pour un **propriétaire**. La route de l'API accepte une **clé d'API standard** portant le scope \`sponsor\` (ou sans scopes), et le \`sponsor\` doit être le wallet lié à cette clé. Voir **sponsoredVault** pour les signatures et les payloads.

Les propriétaires peuvent être des comptes Stellar ordinaires (\`G...\`) ou des identifiants de contrat smart-wallet (\`C...\`) : quand la signature est déléguée à l'infrastructure ACTA, omettez ou suivez les signatures décrites sur chaque page de hook.

## DID sponsorisé (testnet)

Une organisation peut payer le \`did:stellar\` d'un utilisateur sans jamais le contrôler : seul le sponsor signe, et le controller possède le DID dès la version 1. Cela utilise \`did-stellar-registry\` v0.3.0 via \`POST /contracts/did/register-sponsored\`, donc c'est **testnet uniquement** aujourd'hui (mainnet exécute le registre v0.2.0 et \`/config\` renvoie \`didRegisterSponsoredSupported: false\`).

\`\`\`ts
import { useSponsoredDid } from "@acta-team/credentials";

const sponsored = useSponsoredDid();

if (await sponsored.isSupported()) {
  // Générez les clés côté SUJET ; seules les valeurs multibase publiques parviennent au sponsor.
  const keys = await sponsored.generateKeys();
  const { did, txId } = await sponsored.registerSponsored({
    sponsor: "G...SPONSOR",       // paie et signe ; doit différer du controller
    controller: "G...SUJET",      // possède le DID dès la version 1
    keys,
    signTransaction,              // signe avec le wallet du sponsor
  });
}
\`\`\`

- \`ActaClient.registerSponsoredDid\` est la méthode prepare/submit sous-jacente ; \`supportsSponsoredDidRegistration()\` lit le flag de \`/config\` en cache. Sur un réseau sans support, le client rejette localement avec une \`ActaApiError\` de code \`register_sponsored_unsupported\` (501).
- L'adresse du controller n'est jamais prouvée on-chain. Une mauvaise adresse laisse un enregistrement que personne ne peut mettre à jour, transférer ni désactiver : validez-la avant l'enregistrement.
- Un \`sponsor\` égal au controller est rejeté (\`sponsor_is_controller\`) : c'est un enregistrement ordinaire.

## Endpoints sans wrapper SDK

Le SDK n'enveloppe pas toutes les routes de l'API. Appelez celles-ci en HTTP simple avec le même en-tête \`X-ACTA-Key\` (voir **Référence API**) :

- \`POST /contracts/vc/batch-issue\` (émission par lot)
- \`/contracts/issuer-registry/*\` (registre des émetteurs, clés admin pour les écritures)
- \`GET /contracts/vault/vc-count\`, \`GET /contracts/vault/issuers/denied\`, \`GET /contracts/vault/issuers/denied/count\`, \`GET /contracts/vault/{owner}\`

## Méthodes dépréciées

\`createCredential\`, \`getDefaults\`, \`prepareStoreTx\`, \`prepareListVcIdsTx\`, \`prepareGetVcTx\` et \`vaultStore\` sont des stubs dépréciés dont la suppression est prévue en **2.0.0**. Migrez vers \`vcIssue\`, \`getConfig\`, \`vaultListVcIdsDirect\` et \`vaultGetVcDirect\` (ou les hooks).
    `,
};
