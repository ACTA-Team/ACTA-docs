import type { DocPage } from "@/@types/docs";

export const actaClient: DocPage = {
  slug: "actaClient",
  title: "ActaClient",
  section: "Credentials SDK",
  tocItems: [
    "Obtener el cliente",
    "Constructor y configuración",
    "Info y config",
    "Identidad del emisor",
    "Métodos de lectura",
    "Métodos de escritura (prepare/submit)",
    "DID patrocinado (testnet)",
    "Ejemplo manual de prepare/submit",
    "Lo que el cliente no envuelve",
    "Métodos deprecados",
  ],
  content: `
# ActaClient

\`ActaClient\` es el cliente HTTP que está debajo de cada hook. Úsalo directamente cuando necesites métodos que los hooks no envuelven (\`vaultSetDid\`, \`vaultPush\`, \`vaultSetNewOwner\`, \`sponsoredVaultCreate\`, \`registerSponsoredDid\`), cuando quieras control manual de los pasos prepare/submit, o fuera de React.

## Obtener el cliente

Dentro de React, toma el cliente contextual (comparte la \`baseURL\` y la API key del provider):

\`\`\`ts
import { useActaClient } from "@acta-team/credentials";

const client = useActaClient(); // must be under <ActaConfig>
\`\`\`

Fuera de React, constrúyelo directamente:

\`\`\`ts
import { ActaClient, testNet } from "@acta-team/credentials";

const client = new ActaClient(testNet, process.env.ACTA_API_KEY);
\`\`\`

## Constructor y configuración

\`\`\`ts
new ActaClient(baseURL, apiKey?, identityOptions?)
\`\`\`

- La **red** se infiere de la URL: un host que contiene \`mainnet\` o \`production\` (por ejemplo \`production-api.acta.build\`) es mainnet; cualquier otro, incluidos localhost y hosts de staging, es testnet.
- **Resolución de la API key**: el argumento explícito \`apiKey\` gana; si no, la variable de entorno específica de red (\`ACTA_API_KEY_MAINNET\` / \`ACTA_API_KEY_TESTNET\`), y luego \`ACTA_API_KEY\`. La construcción lanza un error si no se encuentra ninguna clave. La clave se envía como \`X-ACTA-Key\` en cada request.
- Cada request expira a los **30 segundos** por defecto (\`timeoutMs\`) y cada fallo rechaza con un **\`ActaApiError\`** (\`status\`, \`code\`, \`requestId?\`, \`isTimeout\`, \`isNetworkError\`).

\`identityOptions\` (\`ActaClientIdentityOptions\`) ajusta la capa de auto-onboarding de DID:

| Opción | Por defecto | Propósito |
|--------|---------|---------|
| \`storage\` | IndexedDB (navegador) / ninguno (Node) | Dónde persisten las identidades de emisor. En un servidor, registrar un DID nuevo sin él lanza \`EphemeralIssuerStorageError\` |
| \`allowEphemeralStorage\` | false | Acepta una identidad en memoria que se pierde al reiniciar (tests, demos, scripts cortos) |
| \`rpcUrl\` | Default de la red | RPC de Stellar para el registro de DID |
| \`registryContractId\` | Default de la red | Override del registro did:stellar |
| \`allowHttp\` | false | Permite RPC sin HTTPS (desarrollo local) |
| \`timeoutMs\` | 30000 | Timeout de cada request que hace el cliente |
| \`configCacheTtlMs\` | 300000 | TTL de la caché de \`getConfig()\` |

## Info y config

| Método | Devuelve |
|--------|---------|
| \`getNetwork()\` | \`"mainnet"\` o \`"testnet"\` |
| \`getHealth()\` | Resultado de \`GET /health\` |
| \`getConfig()\` | Resultado de \`GET /config\`, cacheado ~5 minutos (\`rpcUrl\`, \`networkPassphrase\`, \`networkType\`, \`factoryContractId\`, \`vaultWasmHash\`, \`didStellarRegistryId\`, \`didStellarRegistryVersion\`, \`didRegisterSponsoredSupported\`, \`actaContractId\`) |
| \`supportsSponsoredDidRegistration()\` | \`true\` cuando \`/config\` reporta soporte de DID patrocinado (hoy, testnet) |
| \`clearConfigCache()\` | Descarta la config cacheada |

## Identidad del emisor

| Método | Propósito |
|--------|---------|
| \`getOrCreateIssuerIdentity({ controller, signTransaction })\` | Devuelve la identidad guardada o acuña + registra un nuevo did:stellar (una sola firma de wallet). Lanza \`EphemeralIssuerStorageError\` antes de firmar si fuera a registrar sobre un almacenamiento que muere con el proceso |
| \`getIssuerIdentity(controller)\` | Devuelve la identidad guardada o \`null\`, nunca registra |

## Métodos de lectura

| Método | Endpoint |
|--------|----------|
| \`vaultListVcIdsDirect({ owner })\` | \`POST /contracts/vault/list-vc-ids\` |
| \`vaultGetVcDirect({ owner, vcId })\` | \`POST /contracts/vault/get-vc\` |
| \`vaultVerify({ owner, vcId })\` | \`POST /contracts/vault/verify-vc\` |
| \`getContractVersion({ owner? })\` | \`GET /contracts/version\` |

Estos métodos leen la **bóveda canónica** del propietario. Siguen aceptando \`contractId\` / \`vaultContractId\` (y \`getContractVersion\` acepta \`sourcePublicKey\`) por retrocompatibilidad, pero la API ignora esos campos: la bóveda siempre se deriva de \`owner\`. Una bóveda creada con un \`userSalt\` no predeterminado no se puede leer con estos métodos; llama a las rutas REST directamente con \`userSalt\`.

## Métodos de escritura (prepare/submit)

Cada escritura acepta un payload de unión: el objeto de **prepare** (los campos de la operación) o \`{ signedXdr }\` para hacer **submit**. El campo opcional \`contractId\` que algunos payloads todavía aceptan lo ignora la API (la bóveda se deriva del owner y de \`userSalt\`). El tipo de retorno es \`TxResponse\` = \`{ xdr, network }\` (prepare) o \`{ tx_id }\` (submit); usa los guards exportados \`isTxPrepareResponse\` / \`isTxSubmitResponse\` para distinguirlos.

| Método | Endpoint | Campos de prepare |
|--------|----------|----------------|
| \`vaultCreate\` | \`/contracts/vault/create\` | \`owner\`, \`didUri\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`vcIssue\` | \`/contracts/vc/issue\` | \`owner\`, \`vcId\`, \`vcData\`, \`issuer\`, \`issuerDid?\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`revokeCredentialViaApi\` | \`/contracts/vc/revoke\` | \`owner\`, \`vcId\`, \`date?\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`vaultDenyIssuer\` / \`vaultAllowIssuer\` | \`/contracts/vault/deny-issuer\` / \`allow-issuer\` | \`owner\`, \`issuer\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`vaultAuthorizeIssuer\` / \`vaultRevokeIssuerViaApi\` | rutas alias de retrocompatibilidad (authorize = allow, revoke = deny) | igual que arriba |
| \`vaultRevokeVault\` | \`/contracts/vault/revoke-vault\` | \`owner\`, \`sourcePublicKey?\`, \`userSalt?\` |
| \`vaultSetNewOwner\` | \`/contracts/vault/set-new-owner\` | \`owner\`, \`newOwner\`, \`sourcePublicKey\` |
| \`vaultSetDid\` | \`/contracts/vault/set-vault-did\` | \`owner\`, \`didUri\`, \`sourcePublicKey?\`, \`userSalt?\`, \`vaultContract?\` |
| \`vaultPush\` | \`/contracts/vault/push\` | \`fromOwner\`, \`toOwner\`, \`vcId\`, \`issuer\` (requerido por el tipo del SDK, ignorado por la API), \`sourcePublicKey\` |
| \`sponsoredVaultCreate\` | \`/contracts/sponsored-vault/create\` | \`sponsor\`, \`owner\`, \`didUri\`, \`sourcePublicKey\` (\`sponsor\` debe ser la wallet de la key) |
| \`registerSponsoredDid\` | \`/contracts/did/register-sponsored\` | \`sponsor\`, \`did\`, \`record\`, \`sourcePublicKey?\` (solo testnet) |

## DID patrocinado (testnet)

\`registerSponsoredDid\` prepara/envía \`register_sponsored\` en \`did-stellar-registry\` v0.3.0: el sponsor paga y es el único firmante, y \`record.controller\` es dueño del DID desde la versión 1. Construye \`did\` con \`generateSponsoredDid(client.getNetwork())\` y \`record\` con \`buildSponsoredDidRecord({ controller, keys })\`, donde \`keys\` sale de \`generateSponsoredDidKeys()\` ejecutado del lado del sujeto. El cliente revisa primero \`supportsSponsoredDidRegistration()\` y rechaza con \`register_sponsored_unsupported\` (501) en mainnet, que corre el registry v0.2.0. El wrapper de React es \`useSponsoredDid\` (ver **Resumen**).

## Ejemplo manual de prepare/submit

Los hooks hacen este baile por ti; con el cliente lo conduces tú mismo:

\`\`\`ts
import { isTxPrepareResponse, isTxSubmitResponse } from "@acta-team/credentials";

// 1. Prepare
const prepared = await client.vaultSetDid({
  owner: "G...",
  didUri: "did:stellar:testnet:...",
  sourcePublicKey: "G...",
});
if (!isTxPrepareResponse(prepared)) throw new Error("prepare failed");

// 2. Sign with any Stellar wallet
const signedXdr = await signTransaction(prepared.xdr, {
  networkPassphrase: prepared.network,
});

// 3. Submit
const result = await client.vaultSetDid({ signedXdr });
if (isTxSubmitResponse(result)) console.log(result.tx_id);
\`\`\`

## Lo que el cliente no envuelve

\`ActaClient\` no tiene método para \`POST /contracts/vc/batch-issue\`, las rutas \`/contracts/issuer-registry/*\` ni las lecturas GET de bóveda (\`vc-count\`, \`issuers/denied\`, \`issuers/denied/count\`, \`/contracts/vault/{owner}\`). Llámalas por HTTP con la misma \`X-ACTA-Key\`; ver **Referencia de API**.

## Métodos deprecados

\`createCredential\`, \`getDefaults\`, \`prepareStoreTx\`, \`prepareListVcIdsTx\`, \`prepareGetVcTx\` y \`vaultStore\` son stubs deprecados cuya eliminación está programada para la **2.0.0**. Migra a \`vcIssue\`, \`getConfig\`, \`vaultListVcIdsDirect\` y \`vaultGetVcDirect\`.
    `,
};
