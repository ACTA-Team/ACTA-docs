import type { DocPage } from "@/@types/docs";

export const registry: DocPage = {
  slug: "did-registry",
  title: "Registry & Resolver",
  section: "DID",
  tocItems: [
    "On-chain registry",
    "The DID record",
    "Record limits",
    "Contract operations",
    "Deployed contracts",
    "Hosted resolver (did.acta.build)",
    "Endpoints",
    "Resolution endpoint",
    "Mutation endpoints",
    "Prepare/Submit",
    "Rate limits & errors",
  ],
  content: `
# Registry & Resolver

The state of every \`did:stellar\` lives in the **did-stellar-registry** Soroban contract. The hosted resolver at **\`https://did.acta.build\`** is a stateless HTTP convenience on top of it: it resolves DIDs, prepares unsigned XDRs, and submits signed ones. It requires **no authentication** and never holds keys.

## On-chain registry

- One entry per DID in **Soroban persistent storage**, keyed by the 16-byte DID id.
- **Reads are free**: resolution uses \`getLedgerEntries\` on Stellar RPC, no transaction or fee involved.
- The contract is a *dumb store*: it persists exactly what \`register\`/\`update\` send. It never fills defaults or invents keys. Bookkeeping fields (\`version\`, \`createdLedger\`, \`updatedLedger\`, \`deactivated\`) are contract-owned and overwrite anything the caller passes.

## The DID record

| Field | Type | Constraint |
|-------|------|-----------|
| \`controller\` | Stellar address | Classic \`G...\` account or \`C...\` contract (smart account) |
| \`authentication\` | \`DidKey[]\` | 1 to 3 keys (at least 1 required) |
| \`assertionMethod\` | \`DidKey[]\` | 0 to 3 keys |
| \`keyAgreement\` | \`DidKey[]\` | 0 or 1 key |
| \`services\` | \`DidService[]\` | 0 to 3 entries |
| \`metadataUri\` | optional string | HTTPS only, max 255 chars |
| \`metadataHash\` | optional 32 bytes | SHA-256; requires \`metadataUri\` |
| \`version\` | u32 | Starts at 1, +1 per mutation |
| \`createdLedger\` / \`updatedLedger\` | u32 | Ledger sequence numbers |
| \`deactivated\` | bool | One-way flag |

\`DidKey\` is \`{ publicKeyMultibase }\`. \`DidService\` is \`{ idSuffix, serviceType, serviceEndpoint }\`, exposed in the document as \`{did}#service-{idSuffix}\`.

## Record limits

| Limit | Value |
|-------|-------|
| Key multibase length | max 128 chars |
| Service \`idSuffix\` | max 32 chars, \`^[a-z0-9]([a-z0-9-]*[a-z0-9])?$\` |
| Service \`serviceType\` | max 64 chars, non-empty |
| Service / metadata URLs | HTTPS only, max 255 chars |

## Contract operations

| Operation | Auth | Optimistic concurrency |
|-----------|------|------------------------|
| \`register(did_id, initial_record)\` | \`initial_record.controller\` signs | No (new entry) |
| \`register_sponsored(sponsor, did_id, initial_record)\` | \`sponsor\` signs (the controller does not) | No (new entry) |
| \`update(did_id, expected_version, next_record)\` | Current controller | Yes |
| \`transfer_controller(did_id, expected_version, new_controller)\` | Current controller | Yes |
| \`deactivate(did_id, expected_version)\` | Current controller | Yes |
| \`get(did_id)\` | None (read) | No |
| \`propose_admin(new_admin)\` / \`accept_admin()\` | Current admin / proposed admin | No (two-step admin handover) |
| \`get_admin()\` | None (read) | No |

\`register_sponsored\` exists from registry **v0.3.0** (testnet only today). It lets a sponsor pay for and sign a DID registration on behalf of a controller who never signs; the sponsor cannot be the controller itself (error #22). Through the ACTA API it is exposed as \`POST /contracts/did/register-sponsored\` on testnet; on mainnet the API answers \`501 register_sponsored_unsupported\`, and \`GET /config\` reports \`didRegisterSponsoredSupported\`.

Contract error codes are documented in **[Contract errors](doc:contract-errors)** (did:stellar registry table).

## Deployed contracts

| Network | Registry contract ID | Version |
|---------|----------------------|---------|
| Testnet | \`CAJQFHGAJR5Q2NMGM7IYGM2KK6FLQXT634XZMGEYKKOYN2E2ONCFRSQK\` | 0.3.0 |
| Mainnet | \`CD6LSWW5ZSXOO5WAIHKQLQ262TW7BPI37PNEVMMA273BAPC65NN2AYXQ\` | 0.2.0 |

These are the registries used by \`did.acta.build\` and the ACTA API. The live values are also published at \`https://did.acta.build/.well-known/acta-did-stellar.json\` and in each API host's \`GET /config\`.

> **Library default on testnet:** \`@acta-team/did-stellar\` 0.1.2 still ships the previous testnet registry (\`CB7ATU7...NNZJ\`, v0.1.0) as its built-in default. Until a new release updates it, pass \`registryContractId\` explicitly on testnet (see **[TypeScript Library](doc:did-library)**). The mainnet default is correct.

## Hosted resolver (did.acta.build)

- **No authentication** and **no key custody**: it only handles unsigned and signed XDRs.
- **Multi-network**: one deployment serves both testnet and mainnet, routing each request by the network inside the DID.
- Stateless and horizontally scalable; resolution results are cached ~30 seconds.

## Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | \`/health\` | Liveness + configured networks |
| GET | \`/docs\` | Swagger UI |
| GET | \`/openapi.json\` | OpenAPI 3.1 spec |
| GET | \`/.well-known/acta-did-stellar.json\` | Network manifest: registry, factory and API ids per network |
| GET | \`/1.0/identifiers/{did}\` | **DIF Universal Resolver** endpoint (W3C DID resolution) |
| GET | \`/v1/dids/stellar/{did}\` | Raw on-chain DID record |
| GET | \`/v1/dids/stellar?controller=G...&network=testnet\` | DIDs controlled by an address (from an index) |
| POST | \`/v1/dids/stellar\` | Register (prepare/submit) |
| POST | \`/v1/dids/stellar/{did}/update\` | Update (prepare/submit) |
| POST | \`/v1/dids/stellar/{did}/transfer\` | Transfer controller (prepare/submit) |
| POST | \`/v1/dids/stellar/{did}/deactivate\` | Deactivate, irreversible (prepare/submit) |
| POST | \`/v1/dids/stellar/submit\` | Submit any signed XDR |

## Resolution endpoint

### GET /1.0/identifiers/{did}

Returns the W3C DID Resolution Result (\`didDocument\` + \`didDocumentMetadata\` + \`didResolutionMetadata\`). Content negotiation: \`application/did+ld+json\` (default, with \`@context\`) or \`application/did+json\`.

\`\`\`bash
curl https://did.acta.build/1.0/identifiers/did:stellar:testnet:znfxngsh46vkyqu6inrx4omphi
\`\`\`

| Status | Meaning |
|--------|---------|
| 200 | Active DID resolved |
| 400 | Invalid DID (\`didResolutionMetadata.error: "invalidDid"\`) |
| 404 | Not registered |
| 410 | Deactivated (tombstone document) |
| 502 | Stellar RPC unreachable |

### GET /v1/dids/stellar/{did}

Returns the raw on-chain record without W3C wrapping: \`{ did, didId, record: { controller, authentication, assertionMethod, keyAgreement, services, version, createdLedger, updatedLedger, deactivated } }\`. Use it to read the current \`version\` before an update, or the \`controller\` directly.

### GET /v1/dids/stellar?controller=...&network=...

Lists the DIDs whose on-chain controller is the given \`G...\` or \`C...\` address, from an index the service keeps in sync with the registry. Both query parameters are required. Response: \`{ controller, network, count, dids: [{ did, didId, version, deactivated, createdLedger, updatedLedger }], index: { verified, fromLedger, toLedger, syncedAt } }\`. Use it before registering to avoid minting a duplicate DID for the same wallet. While the index is still backfilling it answers \`503 index_warming\` with \`Retry-After\`.

## Mutation endpoints

All mutations are POST and follow the same **prepare/submit** pattern used across ACTA.

**Register (prepare):**

\`\`\`bash
curl -X POST https://did.acta.build/v1/dids/stellar \\
  -H "Content-Type: application/json" \\
  -d '{
    "did": "did:stellar:testnet:...",
    "sourcePublicKey": "G...",
    "record": {
      "controller": "G...",
      "authentication": [{ "publicKeyMultibase": "z6Mk..." }],
      "assertionMethod": [{ "publicKeyMultibase": "z6Mk..." }],
      "keyAgreement": [],
      "services": []
    }
  }'
\`\`\`

Response: \`{ "xdr": "...", "network": "testnet", "networkPassphrase": "..." }\`

**Submit** (after signing with the controller wallet):

\`\`\`bash
curl -X POST https://did.acta.build/v1/dids/stellar/submit \\
  -H "Content-Type: application/json" \\
  -d '{ "signedXdr": "AAAA...", "network": "testnet" }'
\`\`\`

\`network\` (\`"testnet"\` or \`"mainnet"\`) is **required** on submit: there is no DID in the path to infer it from, so a body without it fails with \`network_invalid\`.

Response: \`{ "txId": "..." }\`

- **Update**: \`POST /v1/dids/stellar/{did}/update\` with \`{ expectedVersion, sourcePublicKey, record }\`. Full record replacement; a stale version returns \`409 version_mismatch\`.
- **Transfer**: \`POST /v1/dids/stellar/{did}/transfer\` with \`{ expectedVersion, newController, sourcePublicKey }\`.
- **Deactivate**: \`POST /v1/dids/stellar/{did}/deactivate\` with \`{ expectedVersion, sourcePublicKey }\`. Afterwards the DID resolves with \`410\`.

## Prepare/Submit

Mode is selected by the body: with \`signedXdr\` present, the route submits; without it, the route validates and returns the unsigned \`xdr\` plus the network passphrase. The controller's Stellar wallet signs the transaction envelope; DID keys inside the record are separate material (they sign credentials and Proof of Control challenges, never the registration transaction).

## Rate limits & errors

- Per-IP rate limit: **120 requests per 60 seconds** by default, with \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\`, and \`Retry-After\` headers; \`429\` returns \`{ "code": "rate_limited" }\`.
- Every error uses a stable envelope \`{ code, message, details? }\` where \`code\` is a machine-readable string shared with the TypeScript library (e.g. \`did_invalid\`, \`did_already_exists\`, \`version_mismatch\`, \`did_deactivated\`, \`tx_submission_failed\`). Branch on \`code\`, never on \`message\`.
- Requests carry an \`X-Request-ID\` correlation header, echoed back in responses.
    `,
};
