import type { DocPage } from "@/@types/docs";

export const overview: DocPage = {
  slug: "sdk-overview",
  title: "Overview",
  section: "Credentials SDK",
  tocItems: [
    "Install",
    "Architecture",
    "Exports",
    "Provider (ActaConfig)",
    "Environment variables",
    "Accessing the client",
    "Hooks summary",
    "Issuer identity (auto-onboarding)",
    "Error handling",
    "sponsoredVault",
    "Sponsored DID (testnet)",
    "Endpoints without an SDK wrapper",
    "Deprecated methods",
  ],
  content: `
# Credentials SDK Overview

Production package: **\`@acta-team/credentials\`** (install with npm / pnpm / yarn). **\`@acta-team/acta-sdk\`** is a former name that is not published on npm; if you see it in older material, install \`@acta-team/credentials\` instead. The package provides a React **\`ActaConfig\`** mounts an **\`ActaClient\`** in context, exposed through **\`useActaClient()\`**, plus hooks for vault reads/writes and credential issuance/revocation. The network comes from **\`baseURL\`**: a host that contains \`mainnet\` or \`production\` is mainnet, anything else is testnet.

## Install

\`\`\`bash
npm install @acta-team/credentials
\`\`\`

## Architecture

Vaults are **single-tenant**: each owner has their own \`vc-vault\` contract, deployed deterministically by a single \`vc-vault-factory\` per network. The API/SDK derive an owner's vault address from \`(factory, owner, userSalt)\`; the default \`userSalt\` is 32 zero bytes, giving one canonical vault per owner. Pass a non-default \`userSalt\` on create/read/issue calls to select an additional vault for the same owner.

Issuance is **open by default** (deny-by-exception): owners block issuers with \`denyIssuer\` and unblock them with \`allowIssuer\`. The issuer must be a registered, resolvable \`did:stellar\`; bare wallet addresses and \`did:pkh\` are no longer accepted as issuer DID.

## Exports

- **\`ActaConfig\`**: Provider - required \`baseURL\`; optional explicit \`apiKey\`.
- **\`useActaClient\`**: Returns the contextual \`ActaClient\` (must be rendered under \`ActaConfig\`).
- **Hooks**: \`useVault\`, \`useCredential\`, \`useVaultRead\`, \`useSponsoredDid\`.
- **\`ActaClient\`**: direct client methods, including \`getHealth\`, \`getConfig\` (cached ~5 min, \`clearConfigCache()\` to reset), \`vaultSetDid\`, \`vaultSetNewOwner\`, \`vaultPush\`, \`sponsoredVaultCreate\` (see **sponsoredVault**), \`registerSponsoredDid\` and \`supportsSponsoredDidRegistration\` (see **Sponsored DID (testnet)**).
- **Errors**: \`ActaApiError\` and \`normalizeError\` (see **Error handling**).
- **Identity**: \`getOrCreateIssuerIdentity\` / \`getIssuerIdentity\` on the client, the \`IssuerIdentityProvider\` class, storage helpers (\`IndexedDbIssuerIdentityStorage\`, \`InMemoryIssuerIdentityStorage\`, \`autoSelectStorage\`, \`isIndexedDbAvailable\`) and \`EphemeralIssuerStorageError\`.
- **Sponsored DID helpers**: \`generateSponsoredDid\`, \`generateSponsoredDidKeys\`, \`buildSponsoredDidRecord\`.
- **URLs**: \`mainNet\` (\`https://production-api.acta.build\`) and \`testNet\` (\`https://sandbox-api.acta.build\`). Any custom string \`baseURL\` is also accepted (staging, localhost); it is treated as testnet unless the host contains \`mainnet\` or \`production\`.
- **Subpath exports**: \`@acta-team/credentials/types\` and \`@acta-team/credentials/hooks\`. The package ships both ESM and CJS with TypeScript declarations; \`ActaConfig\` is a client component (\`"use client"\`), compatible with the Next.js App Router.

## Provider (\`ActaConfig\`)

\`\`\`tsx
import { ActaConfig, mainNet } from "@acta-team/credentials";

export function App() {
  return (
    <ActaConfig baseURL={mainNet}>
      {/* your app */}
    </ActaConfig>
  );
}
\`\`\`

Pass **\`apiKey\`** to the provider if you do not want to rely on env-based resolution.

## Environment variables

The library resolves an API key in this order unless you pass \`apiKey\` on \`ActaConfig\`:

- Network-specific: \`ACTA_API_KEY_MAINNET\`, \`ACTA_API_KEY_TESTNET\`
- Fallback for either network: \`ACTA_API_KEY\`

The key is attached as header **\`X-ACTA-Key\`** on outbound requests.

## Accessing the client

\`\`\`ts
import { useActaClient } from "@acta-team/credentials";

const client = useActaClient();
const config = await client.getConfig();
// config: { rpcUrl, networkPassphrase, networkType, factoryContractId, vaultWasmHash,
//           didStellarRegistryId, didStellarRegistryVersion, didRegisterSponsoredSupported, actaContractId }
// actaContractId is a back-compat alias of factoryContractId
\`\`\`

## Hooks summary

- **\`useVault\`** - \`createVault\`, \`denyIssuer\`, \`allowIssuer\` (plus back-compat aliases: \`authorizeIssuer\` ≙ allow, \`revokeIssuer\` ≙ deny).
- **\`useCredential\`** - \`issue\`, \`revoke\`.
- **\`useVaultRead\`** - \`listVcIds\`, \`getVc\`, \`verifyVc\`.
- **\`useSponsoredDid\`** - \`isSupported\`, \`generateKeys\`, \`generateDid\`, \`registerSponsored\` (testnet only).

\`userSalt\` is an optional argument on the vault-write and issue calls (\`createVault\`, \`denyIssuer\`, \`allowIssuer\`, \`issue\`, \`revoke\`); omit it to use the owner's canonical vault. The \`useVaultRead\` hooks always target the canonical vault.

## Issuer identity (auto-onboarding)

The SDK owns issuer DID onboarding: when \`issue\` is called without \`issuerDid\`, the client transparently calls \`getOrCreateIssuerIdentity({ controller, signTransaction })\` - it generates an Ed25519 key, mints a \`did:stellar\`, registers it on-chain (one wallet signature, first time only), and persists the identity.

- **Browser**: identities persist in IndexedDB, with the private key encrypted at rest.
- **Node / server**: there is no durable default. Since SDK 1.1.9, registering a new issuer DID without a configured \`storage\` throws **\`EphemeralIssuerStorageError\`** (\`code: "ephemeral_issuer_storage"\`) before anything is signed or sent. Pass a persistent \`IssuerIdentityStorage\` (database, KMS, encrypted file) in \`ActaClientIdentityOptions\`, or pass \`allowEphemeralStorage: true\` for tests and throwaway scripts that accept a new DID on every restart.

\`\`\`ts
const client = new ActaClient(testNet, apiKey, { storage: myStorage });
// or, for tests only:
const scratch = new ActaClient(testNet, apiKey, { allowEphemeralStorage: true });
\`\`\`

## Error handling

Every client request that fails rejects with an **\`ActaApiError\`** (\`status\`, \`code\`, \`requestId?\`, \`isTimeout\`, \`isNetworkError\`, \`details?\`). Every request times out after 30 seconds by default (change it with the \`timeoutMs\` identity option). Use the exported \`normalizeError(err)\` to convert unknown errors into \`ActaApiError\`.

## sponsoredVault

\`ActaClient.sponsoredVaultCreate\` prepares/submits the factory's \`deploy_sponsored\` when a **sponsor** pays or signs vault creation for an **owner**. The API route accepts a **standard API key** that carries the \`sponsor\` scope (or no scopes at all), and the \`sponsor\` must be the wallet bound to that key. See **sponsoredVault** for signatures and payloads.

Owners can be ordinary Stellar accounts (\`G...\`) or smart-wallet contract IDs (\`C...\`): when signing is delegated to ACTA infra, omit or follow the signatures described on each hook page.

## Sponsored DID (testnet)

An organisation can pay for a user's \`did:stellar\` without ever controlling it: only the sponsor signs, and the controller owns the DID from version 1. This uses \`did-stellar-registry\` v0.3.0 through \`POST /contracts/did/register-sponsored\`, so it is **testnet only** today (mainnet runs registry v0.2.0 and \`/config\` reports \`didRegisterSponsoredSupported: false\`).

\`\`\`ts
import { useSponsoredDid } from "@acta-team/credentials";

const sponsored = useSponsoredDid();

if (await sponsored.isSupported()) {
  // Generate keys on the SUBJECT's side; only the public multibase values reach the sponsor.
  const keys = await sponsored.generateKeys();
  const { did, txId } = await sponsored.registerSponsored({
    sponsor: "G...SPONSOR",       // pays and signs; must differ from the controller
    controller: "G...SUBJECT",    // owns the DID from version 1
    keys,
    signTransaction,              // signs with the sponsor's wallet
  });
}
\`\`\`

- \`ActaClient.registerSponsoredDid\` is the prepare/submit method underneath; \`supportsSponsoredDidRegistration()\` reads the cached \`/config\` flag. On a network without support the client rejects locally with \`ActaApiError\` code \`register_sponsored_unsupported\` (501).
- The controller address is never proved on-chain. A wrong address leaves a record nobody can update, transfer or deactivate, so validate it before registering.
- \`sponsor\` equal to the controller is rejected (\`sponsor_is_controller\`): that is plain registration.

## Endpoints without an SDK wrapper

The SDK does not wrap every API route. Call these with plain HTTP and the same \`X-ACTA-Key\` header (see **API Reference**):

- \`POST /contracts/vc/batch-issue\` (batch issuance)
- \`/contracts/issuer-registry/*\` (issuer registry, admin keys for writes)
- \`GET /contracts/vault/vc-count\`, \`GET /contracts/vault/issuers/denied\`, \`GET /contracts/vault/issuers/denied/count\`, \`GET /contracts/vault/{owner}\`

## Deprecated methods

\`createCredential\`, \`getDefaults\`, \`prepareStoreTx\`, \`prepareListVcIdsTx\`, \`prepareGetVcTx\`, and \`vaultStore\` are deprecated stubs scheduled for removal in **2.0.0**. Migrate to \`vcIssue\`, \`getConfig\`, \`vaultListVcIdsDirect\`, and \`vaultGetVcDirect\` (or the hooks).
    `,
};
