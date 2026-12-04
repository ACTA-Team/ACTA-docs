import type { DocPage } from "@/@types/docs";

export const actaClient: DocPage = {
  slug: "actaClient",
  title: "ActaClient",
  section: "Credentials SDK",
  tocItems: [
    "Obtenir le client",
    "Constructeur et configuration",
    "Infos et config",
    "Identité de l'émetteur",
    "Méthodes de lecture",
    "Méthodes d'écriture (prepare/submit)",
    "DID sponsorisé (testnet)",
    "Exemple manuel de prepare/submit",
    "Ce que le client n'enveloppe pas",
    "Méthodes dépréciées",
  ],
  content: `
# ActaClient

\`ActaClient\` est le client HTTP sous-jacent à chaque hook. Utilisez-le directement quand vous avez besoin de méthodes que les hooks n'enveloppent pas (\`vaultSetDid\`, \`vaultPush\`, \`vaultSetNewOwner\`, \`sponsoredVaultCreate\`, \`registerSponsoredDid\`), quand vous voulez un contrôle manuel des étapes prepare/submit, ou en dehors de React.

## Obtenir le client

Dans React, prenez le client contextuel (il partage la \`baseURL\` et la clé d'API du provider) :

\`\`\`ts
import { useActaClient } from "@acta-team/credentials";

const client = useActaClient(); // doit être sous <ActaConfig>
\`\`\`

En dehors de React, construisez-le directement :

\`\`\`ts
import { ActaClient, testNet } from "@acta-team/credentials";

const client = new ActaClient(testNet, process.env.ACTA_API_KEY);
\`\`\`

## Constructeur et configuration

\`\`\`ts
new ActaClient(baseURL, apiKey?, identityOptions?)
\`\`\`

- **Le réseau** est déduit de l'URL : un hôte contenant \`mainnet\` ou \`production\` (par exemple \`production-api.acta.build\`) est mainnet ; tout autre, y compris localhost et les hôtes de staging, est testnet.
- **Résolution de la clé d'API** : l'argument \`apiKey\` explicite l'emporte ; sinon la variable d'environnement spécifique au réseau (\`ACTA_API_KEY_MAINNET\` / \`ACTA_API_KEY_TESTNET\`), puis \`ACTA_API_KEY\`. La construction lève une exception si aucune clé n'est trouvée. La clé est envoyée en tant que \`X-ACTA-Key\` sur chaque requête.
- Chaque requête expire après **30 secondes** par défaut (\`timeoutMs\`) et tout échec est rejeté avec une **\`ActaApiError\`** (\`status\`, \`code\`, \`requestId?\`, \`isTimeout\`, \`isNetworkError\`).

\`identityOptions\` (\`ActaClientIdentityOptions\`) règle la couche d'auto-onboarding DID :

| Option | Valeur par défaut | Rôle |
|--------|---------|---------|
| \`storage\` | IndexedDB (navigateur) / aucun (Node) | Où persistent les identités d'émetteur. Sur un serveur, enregistrer un nouveau DID sans lui lève \`EphemeralIssuerStorageError\` |
| \`allowEphemeralStorage\` | false | Accepte une identité en mémoire perdue au redémarrage (tests, démos, scripts courts) |
| \`rpcUrl\` | Défaut du réseau | RPC Stellar pour l'enregistrement du DID |
| \`registryContractId\` | Défaut du réseau | Remplacement du registre did:stellar |
| \`allowHttp\` | false | Autoriser un RPC non HTTPS (développement local) |
| \`timeoutMs\` | 30000 | Délai d'expiration de chaque requête du client |
| \`configCacheTtlMs\` | 300000 | TTL du cache de \`getConfig()\` |

## Infos et config

| Méthode | Retourne |
|--------|---------|
| \`getNetwork()\` | \`"mainnet"\` ou \`"testnet"\` |
| \`getHealth()\` | Résultat de \`GET /health\` |
| \`getConfig()\` | Résultat de \`GET /config\`, en cache ~5 minutes (\`rpcUrl\`, \`networkPassphrase\`, \`networkType\`, \`factoryContractId\`, \`vaultWasmHash\`, \`didStellarRegistryId\`, \`didStellarRegistryVersion\`, \`didRegisterSponsoredSupported\`, \`actaContractId\`) |
| \`supportsSponsoredDidRegistration()\` | \`true\` quand \`/config\` indique le support du DID sponsorisé (testnet aujourd'hui) |
| \`clearConfigCache()\` | Vide la config en cache |

## Identité de l'émetteur

| Méthode | Rôle |
|--------|---------|
| \`getOrCreateIssuerIdentity({ controller, signTransaction })\` | Retourne l'identité stockée ou crée + enregistre un nouveau did:stellar (une signature de wallet). Lève \`EphemeralIssuerStorageError\` avant de signer s'il devait enregistrer sur un stockage qui meurt avec le processus |
| \`getIssuerIdentity(controller)\` | Retourne l'identité stockée ou \`null\`, n'enregistre jamais |

## Méthodes de lecture

| Méthode | Endpoint |
|--------|----------|
| \`vaultListVcIdsDirect({ owner })\` | \`POST /contracts/vault/list-vc-ids\` |
| \`vaultGetVcDirect({ owner, vcId })\` | \`POST /contracts/vault/get-vc\` |
| \`vaultVerify({ owner, vcId })\` | \`POST /contracts/vault/verify-vc\` |
| \`getContractVersion({ owner? })\` | \`GET /contracts/version\` |

Ces méthodes lisent le **coffre canonique** du propriétaire. Elles acceptent encore \`contractId\` / \`vaultContractId\` (et \`getContractVersion\` accepte \`sourcePublicKey\`) pour la rétrocompatibilité, mais l'API ignore ces champs : le coffre est toujours dérivé de \`owner\`. Un coffre créé avec un \`userSalt\` non par défaut ne peut pas être lu par ces méthodes ; appelez directement les routes REST avec \`userSalt\`.

## Méthodes d'écriture (prepare/submit)

Chaque écriture accepte un payload en union : l'objet **prepare** (champs de l'opération) ou \`{ signedXdr }\` pour **submit**. Le champ optionnel \`contractId\` que certains payloads acceptent encore est ignoré par l'API (le coffre est dérivé du propriétaire et de \`userSalt\`). Le type de retour est \`TxResponse\` = \`{ xdr, network }\` (prepare) ou \`{ tx_id }\` (submit) ; utilisez les gardes exportées \`isTxPrepareResponse\` / \`isTxSubmitResponse\` pour les distinguer.

| Méthode | Endpoint | Champs prepare |
|--------|----------|----------------|
| \`vaultCreate\` | \`/contracts/vault/create\` | \`owner\`, \`didUri\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`vcIssue\` | \`/contracts/vc/issue\` | \`owner\`, \`vcId\`, \`vcData\`, \`issuer\`, \`issuerDid?\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`revokeCredentialViaApi\` | \`/contracts/vc/revoke\` | \`owner\`, \`vcId\`, \`date?\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`vaultDenyIssuer\` / \`vaultAllowIssuer\` | \`/contracts/vault/deny-issuer\` / \`allow-issuer\` | \`owner\`, \`issuer\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`vaultAuthorizeIssuer\` / \`vaultRevokeIssuerViaApi\` | routes alias de rétrocompatibilité (authorize = allow, revoke = deny) | identiques à ci-dessus |
| \`vaultRevokeVault\` | \`/contracts/vault/revoke-vault\` | \`owner\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`vaultSetNewOwner\` | \`/contracts/vault/set-new-owner\` | \`owner\`, \`newOwner\`, \`sourcePublicKey\` |
| \`vaultSetDid\` | \`/contracts/vault/set-vault-did\` | \`owner\`, \`didUri\`, \`sourcePublicKey?\`, \`userSalt?\`, \`vaultContract?\` |
| \`vaultPush\` | \`/contracts/vault/push\` | \`fromOwner\`, \`toOwner\`, \`vcId\`, \`issuer\` (exigé par le type du SDK, ignoré par l'API), \`sourcePublicKey\` |
| \`sponsoredVaultCreate\` | \`/contracts/sponsored-vault/create\` | \`sponsor\`, \`owner\`, \`didUri\`, \`sourcePublicKey\` (\`sponsor\` doit être le portefeuille de la clé) |
| \`registerSponsoredDid\` | \`/contracts/did/register-sponsored\` | \`sponsor\`, \`did\`, \`record\`, \`sourcePublicKey?\` (testnet uniquement) |

## DID sponsorisé (testnet)

\`registerSponsoredDid\` prépare/soumet \`register_sponsored\` sur \`did-stellar-registry\` v0.3.0 : le sponsor paie et est le seul signataire, et \`record.controller\` possède le DID dès la version 1. Construisez \`did\` avec \`generateSponsoredDid(client.getNetwork())\` et \`record\` avec \`buildSponsoredDidRecord({ controller, keys })\`, où \`keys\` provient de \`generateSponsoredDidKeys()\` exécuté côté sujet. Le client vérifie d'abord \`supportsSponsoredDidRegistration()\` et rejette avec \`register_sponsored_unsupported\` (501) sur mainnet, qui exécute le registre v0.2.0. Le wrapper React est \`useSponsoredDid\` (voir **Aperçu**).

## Exemple manuel de prepare/submit

Les hooks orchestrent ce cycle pour vous ; avec le client, vous le pilotez vous-même :

\`\`\`ts
import { isTxPrepareResponse, isTxSubmitResponse } from "@acta-team/credentials";

// 1. Prepare
const prepared = await client.vaultSetDid({
  owner: "G...",
  didUri: "did:stellar:testnet:...",
  sourcePublicKey: "G...",
});
if (!isTxPrepareResponse(prepared)) throw new Error("prepare failed");

// 2. Signer avec n'importe quel wallet Stellar
const signedXdr = await signTransaction(prepared.xdr, {
  networkPassphrase: prepared.network,
});

// 3. Submit
const result = await client.vaultSetDid({ signedXdr });
if (isTxSubmitResponse(result)) console.log(result.tx_id);
\`\`\`

## Ce que le client n'enveloppe pas

\`ActaClient\` n'a pas de méthode pour \`POST /contracts/vc/batch-issue\`, les routes \`/contracts/issuer-registry/*\` ni les lectures GET de coffre (\`vc-count\`, \`issuers/denied\`, \`issuers/denied/count\`, \`/contracts/vault/{owner}\`). Appelez-les en HTTP avec la même \`X-ACTA-Key\` ; voir **Référence API**.

## Méthodes dépréciées

\`createCredential\`, \`getDefaults\`, \`prepareStoreTx\`, \`prepareListVcIdsTx\`, \`prepareGetVcTx\` et \`vaultStore\` sont des stubs dépréciés dont la suppression est prévue en **2.0.0**. Migrez vers \`vcIssue\`, \`getConfig\`, \`vaultListVcIdsDirect\` et \`vaultGetVcDirect\`.
    `,
};
