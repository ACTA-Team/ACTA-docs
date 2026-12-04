import type { DocPage } from "@/@types/docs";

export const overview: DocPage = {
  slug: "sdk-overview",
  title: "Resumen",
  section: "Credentials SDK",
  tocItems: [
    "Instalación",
    "Arquitectura",
    "Exports",
    "Provider (ActaConfig)",
    "Variables de entorno",
    "Acceso al cliente",
    "Resumen de hooks",
    "Identidad del emisor (auto-onboarding)",
    "Manejo de errores",
    "sponsoredVault",
    "DID patrocinado (testnet)",
    "Endpoints sin wrapper en el SDK",
    "Métodos deprecados",
  ],
  content: `
# SDK de credenciales - Resumen

Paquete publicado: **\`@acta-team/credentials\`** (instalable con npm, pnpm o yarn). **\`@acta-team/acta-sdk\`** es un nombre anterior que no está publicado en npm; si lo ves en material viejo, instala \`@acta-team/credentials\`. El paquete trae el provider React **\`ActaConfig\`** crea el **\`ActaClient\`** en contexto (accedes con **\`useActaClient()\`**), más hooks para lectura/escritura de bóveda y credenciales. La red viene de **\`baseURL\`**: un host que contiene \`mainnet\` o \`production\` es mainnet; cualquier otro es testnet.

## Instalación

\`\`\`bash
npm install @acta-team/credentials
\`\`\`

## Arquitectura

Las bóvedas son **single-tenant**: cada propietario tiene su propio contrato \`vc-vault\`, desplegado de forma determinista por un único \`vc-vault-factory\` por red. La API/SDK derivan la dirección de la bóveda de un propietario a partir de \`(factory, owner, userSalt)\`; el \`userSalt\` por defecto son 32 bytes en cero, lo que da una bóveda canónica por propietario. Pasa un \`userSalt\` distinto del valor por defecto en las llamadas de create/read/issue para seleccionar otra bóveda del mismo propietario.

La emisión es **abierta por defecto** (denegación por excepción): los propietarios bloquean emisores con \`denyIssuer\` y los desbloquean con \`allowIssuer\`. El emisor debe ser un \`did:stellar\` registrado y resoluble; las direcciones de wallet sueltas y \`did:pkh\` ya no se aceptan como DID de emisor.

## Exports

- **\`ActaConfig\`**: provider - \`baseURL\` obligatorio; \`apiKey\` opcional.
- **\`useActaClient\`**: devuelve el \`ActaClient\` del contexto (hijo de \`ActaConfig\`).
- **Hooks**: \`useVault\`, \`useCredential\`, \`useVaultRead\`, \`useSponsoredDid\`.
- **\`ActaClient\`**: métodos directos del cliente, incluidos \`getHealth\`, \`getConfig\` (con caché de ~5 min, \`clearConfigCache()\` para reiniciarla), \`vaultSetDid\`, \`vaultSetNewOwner\`, \`vaultPush\`, \`sponsoredVaultCreate\` (ver **sponsoredVault**), \`registerSponsoredDid\` y \`supportsSponsoredDidRegistration\` (ver **DID patrocinado (testnet)**).
- **Errores**: \`ActaApiError\` y \`normalizeError\` (ver **Manejo de errores**).
- **Identidad**: \`getOrCreateIssuerIdentity\` / \`getIssuerIdentity\` en el cliente, la clase \`IssuerIdentityProvider\`, helpers de almacenamiento (\`IndexedDbIssuerIdentityStorage\`, \`InMemoryIssuerIdentityStorage\`, \`autoSelectStorage\`, \`isIndexedDbAvailable\`) y \`EphemeralIssuerStorageError\`.
- **Helpers de DID patrocinado**: \`generateSponsoredDid\`, \`generateSponsoredDidKeys\`, \`buildSponsoredDidRecord\`.
- **URLs**: \`mainNet\` (\`https://production-api.acta.build\`) y \`testNet\` (\`https://sandbox-api.acta.build\`). También se acepta cualquier string custom como \`baseURL\` (staging, localhost); se trata como testnet salvo que el host contenga \`mainnet\` o \`production\`.
- **Exports por subruta**: \`@acta-team/credentials/types\` y \`@acta-team/credentials/hooks\`. El paquete se publica en ESM y CJS con declaraciones TypeScript; \`ActaConfig\` es un componente cliente (\`"use client"\`), compatible con el App Router de Next.js.

## Provider (\`ActaConfig\`)

\`\`\`tsx
import { ActaConfig, mainNet } from "@acta-team/credentials";

export function App() {
  return (
    <ActaConfig baseURL={mainNet}>
      {/* tu aplicación */}
    </ActaConfig>
  );
}
\`\`\`

Pasa **\`apiKey\`** en el provider si no quieres depender sólo del entorno.

## Variables de entorno

Sin \`apiKey\` en el provider el SDK resuelve la clave en este orden:

- Por red: \`ACTA_API_KEY_MAINNET\`, \`ACTA_API_KEY_TESTNET\`
- Alternativa única para ambas: \`ACTA_API_KEY\`

La clave va en la cabecera **\`X-ACTA-Key\`** de cada solicitud HTTP.

## Acceso al cliente

\`\`\`ts
import { useActaClient } from "@acta-team/credentials";

const client = useActaClient();
const config = await client.getConfig();
// config: { rpcUrl, networkPassphrase, networkType, factoryContractId, vaultWasmHash,
//           didStellarRegistryId, didStellarRegistryVersion, didRegisterSponsoredSupported, actaContractId }
// actaContractId es un alias de compatibilidad de factoryContractId
\`\`\`

## Resumen de hooks

- **\`useVault\`** - \`createVault\`, \`denyIssuer\`, \`allowIssuer\` (más alias de compatibilidad: \`authorizeIssuer\` ≙ allow, \`revokeIssuer\` ≙ deny).
- **\`useCredential\`** - \`issue\`, \`revoke\`.
- **\`useVaultRead\`** - \`listVcIds\`, \`getVc\`, \`verifyVc\`.
- **\`useSponsoredDid\`** - \`isSupported\`, \`generateKeys\`, \`generateDid\`, \`registerSponsored\` (solo testnet).

\`userSalt\` es un argumento opcional en las llamadas de escritura de bóveda y de emisión (\`createVault\`, \`denyIssuer\`, \`allowIssuer\`, \`issue\`, \`revoke\`); omítelo para usar la bóveda canónica del propietario. Los hooks de \`useVaultRead\` siempre apuntan a la bóveda canónica.

## Identidad del emisor (auto-onboarding)

El SDK es el dueño del onboarding del DID de emisor: cuando se llama a \`issue\` sin \`issuerDid\`, el cliente llama de forma transparente a \`getOrCreateIssuerIdentity({ controller, signTransaction })\` - genera una clave Ed25519, crea un \`did:stellar\`, lo registra on-chain (una firma de wallet, solo la primera vez) y persiste la identidad.

- **Navegador**: las identidades persisten en IndexedDB, con la clave privada cifrada en reposo.
- **Node / servidor**: no hay almacenamiento durable por defecto. Desde el SDK 1.1.9, registrar un DID de emisor nuevo sin \`storage\` configurado lanza **\`EphemeralIssuerStorageError\`** (\`code: "ephemeral_issuer_storage"\`) antes de firmar o enviar nada. Pasa un \`IssuerIdentityStorage\` persistente (base de datos, KMS, archivo cifrado) en \`ActaClientIdentityOptions\`, o \`allowEphemeralStorage: true\` para tests y scripts desechables que aceptan un DID nuevo en cada reinicio.

\`\`\`ts
const client = new ActaClient(testNet, apiKey, { storage: myStorage });
// o, solo para tests:
const scratch = new ActaClient(testNet, apiKey, { allowEphemeralStorage: true });
\`\`\`

## Manejo de errores

Toda solicitud del cliente que falla se rechaza con un **\`ActaApiError\`** (\`status\`, \`code\`, \`requestId?\`, \`isTimeout\`, \`isNetworkError\`, \`details?\`). Cada solicitud expira a los 30 segundos por defecto (se cambia con la opción \`timeoutMs\`). Usa el export \`normalizeError(err)\` para convertir errores desconocidos en \`ActaApiError\`.

## sponsoredVault

\`ActaClient.sponsoredVaultCreate\` prepara/envía el \`deploy_sponsored\` del factory cuando una cuenta **sponsor** paga o firma la creación de bóveda para un **owner**. La ruta de la API acepta una **API key estándar** con el scope \`sponsor\` (o sin scopes), y el \`sponsor\` debe ser la wallet vinculada a esa key. Consulta **sponsoredVault** para firmas y payloads.

El titular de la bóveda puede ser cuenta clásica (\`G...\`) o smart wallet (\`C...\`); cuando la firma la delega la infraestructura de ACTA, los campos de firmante/signing se comportan como en cada página del hook.

## DID patrocinado (testnet)

Una organización puede pagar el \`did:stellar\` de un usuario sin controlarlo nunca: solo firma el sponsor, y el controller es dueño del DID desde la versión 1. Usa \`did-stellar-registry\` v0.3.0 vía \`POST /contracts/did/register-sponsored\`, así que hoy es **solo testnet** (mainnet corre el registry v0.2.0 y \`/config\` devuelve \`didRegisterSponsoredSupported: false\`).

\`\`\`ts
import { useSponsoredDid } from "@acta-team/credentials";

const sponsored = useSponsoredDid();

if (await sponsored.isSupported()) {
  // Genera las claves del lado del SUJETO; al sponsor solo le llegan los valores multibase públicos.
  const keys = await sponsored.generateKeys();
  const { did, txId } = await sponsored.registerSponsored({
    sponsor: "G...SPONSOR",       // paga y firma; debe ser distinto del controller
    controller: "G...SUJETO",     // dueño del DID desde la versión 1
    keys,
    signTransaction,              // firma con la wallet del sponsor
  });
}
\`\`\`

- \`ActaClient.registerSponsoredDid\` es el método prepare/submit de fondo; \`supportsSponsoredDidRegistration()\` lee el flag de \`/config\` en caché. En una red sin soporte el cliente rechaza localmente con \`ActaApiError\` código \`register_sponsored_unsupported\` (501).
- La dirección del controller nunca se prueba on-chain. Una dirección equivocada deja un registro que nadie puede actualizar, transferir ni desactivar, así que valídala antes de registrar.
- Un \`sponsor\` igual al controller se rechaza (\`sponsor_is_controller\`): eso es un registro normal.

## Endpoints sin wrapper en el SDK

El SDK no envuelve todas las rutas de la API. Llama a estas con HTTP plano y la misma cabecera \`X-ACTA-Key\` (ver **Referencia de API**):

- \`POST /contracts/vc/batch-issue\` (emisión en lote)
- \`/contracts/issuer-registry/*\` (registro de emisores, keys admin para escrituras)
- \`GET /contracts/vault/vc-count\`, \`GET /contracts/vault/issuers/denied\`, \`GET /contracts/vault/issuers/denied/count\`, \`GET /contracts/vault/{owner}\`

## Métodos deprecados

\`createCredential\`, \`getDefaults\`, \`prepareStoreTx\`, \`prepareListVcIdsTx\`, \`prepareGetVcTx\` y \`vaultStore\` son stubs deprecados que se eliminarán en **2.0.0**. Migra a \`vcIssue\`, \`getConfig\`, \`vaultListVcIdsDirect\` y \`vaultGetVcDirect\` (o a los hooks).
    `,
};
