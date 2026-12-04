import type { DocPage } from "@/@types/docs";

export const errors: DocPage = {
  slug: "api-errors",
  title: "Errors",
  section: "API Reference",
  tocItems: [
    "Error envelope",
    "HTTP status codes",
    "Authentication & authorization",
    "Validation errors",
    "Issuer DID errors",
    "Request body errors",
    "Sponsored DID registration errors",
    "Issuer registry errors",
    "Rate limiting",
    "Prepare/Submit errors",
    "Contract errors over HTTP",
    "Idempotent retries",
  ],
  content: `
# Errors

Every error the ACTA API returns uses one JSON envelope with a stable, machine-readable code. Branch on \`error\`, never on \`message\`.

## Error envelope

\`\`\`json
{
  "error": "machine_readable_code",
  "message": "Human readable description",
  "details": { "optional": "context" },
  "request_id": "..."
}
\`\`\`

- \`error\` (always): stable code to branch on.
- \`message\` (usually): human-readable description; wording may change between releases.
- \`details\` (sometimes): structured context, e.g. \`{ "path", "method" }\` on \`404 not_found\`.
- \`request_id\` (always): correlation id; include it in support requests. \`5xx\` responses also carry \`trace_id\`.
- \`retry_after\` (on \`429\`): seconds to wait, mirrored in the \`Retry-After\` header.

Unknown paths return \`404 not_found\`; unhandled exceptions return \`500 internal_error\` without leaking internals.

## HTTP status codes

| Status | Meaning |
|--------|---------|
| 200 | Success (prepare and reads) |
| 201 | Success (submit) |
| 400 | Invalid parameters, malformed request or invalid JSON body |
| 401 | Missing, invalid, inactive or expired API key or wallet session |
| 403 | Role, scope or wallet binding not allowed |
| 404 | Resource or route not found |
| 409 | Conflict (already exists / already revoked / stale state) |
| 410 | Gone (revoked vault, deactivated DID) |
| 413 | Request body over 512 KB, or a field too large |
| 429 | Rate limit exceeded |
| 500 | Internal error (carries \`trace_id\`) |
| 501 | Not supported on this network (sponsored DID registration on mainnet) |
| 502 | Upstream unavailable (routes forwarded to the ACTA backend) |
| 503 | Dependency unavailable (e.g. rate limiter, contract not initialized) |

## Authentication & authorization

| Code | Status | Meaning & what to try |
|------|--------|-----------------------|
| \`unauthorized\` | 401 | No key header, unknown or inactive key, expired key, or an invalid/expired wallet session. A key is resolved against the network of the host you call, so a testnet key sent to \`production-api\` (or the reverse) is also \`unauthorized\`. **Try:** create a key on the right network (see [API Keys](doc:api-keys)) and send it on every \`/contracts/*\` request. |
| \`forbidden\` | 403 | The role is not allowed (issuer-registry writes need an admin key), or a wallet binding failed: \`owner\` / \`fromOwner\` on \`list-vc-ids\`, \`get-vc\` and \`push\`; \`issuer\` (and \`sourcePublicKey\`) on \`issue\` and \`batch-issue\`; \`sponsor\` (and \`sourcePublicKey\`) on sponsored routes. Admin keys are exempt from the bindings. **Try:** use the key created for that wallet. |
| \`insufficient_scope\` | 403 | The key carries scopes and none of them allows this route (see [API Keys](doc:api-keys)). **Try:** create a key with the needed scope, or one without scopes. |

## Validation errors

Returned as \`400\` with a field-specific code:

| Code | Meaning |
|------|---------|
| \`owner_required\` / \`owner_invalid\` | Missing or malformed vault owner (\`G...\`) |
| \`issuer_required\` / \`issuer_invalid\` | Missing or malformed issuer address |
| \`vcId_required\` | Missing credential id (max 64 chars) |
| \`vcData_required\` | Missing credential payload (max 10,000 chars) |
| \`userSalt_invalid\` | Salt must be 32 bytes hex (64 hex chars) |
| \`vaultContract_invalid\` | Must be a valid \`C...\` contract id |
| \`limit_too_large\` | Pagination \`limit\` above 200 |
| \`batch_empty\` / \`batch_too_large\` | Batch must contain 1 to 5 credentials |
| \`vcs[i].vcId_too_long\` / \`vcs[i].vcData_too_long\` | A batch entry exceeds the field caps |
| \`payload_too_large\` | Request body over the limit (413) |

## Issuer DID errors

The full family (\`issuerDid_required\`, \`issuerDid_invalid\`, \`issuerDid_unresolvable\`, \`issuerDid_controller_mismatch\`, \`issuerDid_network_mismatch\`, \`issuerDid_deactivated\`, \`issuerDid_registry_unavailable\`) is documented with remedies in **[Contract errors](doc:contract-errors)**, and the did:stellar background lives in the **[DID section](doc:did-overview)**.

## Request body errors

| Code | Status | Meaning |
|------|--------|---------|
| \`invalid_json\` | 400 | The body is not valid JSON |
| \`payload_too_large\` | 413 | The body exceeds the 512 KB limit |
| \`bad_request\` | 400 | Other malformed requests, including an \`Idempotency-Key\` header over 200 characters |

## Sponsored DID registration errors

Returned by \`POST /contracts/did/register-sponsored\` (see [Sponsored Vault](doc:api-sponsored-vault)):

| Code | Status | Meaning |
|------|--------|---------|
| \`register_sponsored_unsupported\` | 501 | The network's \`did-stellar-registry\` has no \`register_sponsored\` (mainnet today). Check \`GET /config\` → \`didRegisterSponsoredSupported\` first |
| \`sponsor_is_controller\` | 409 | \`sponsor\` equals \`record.controller\`; use the normal self-registration instead |
| \`sponsor_required\` / \`did_required\` / \`record_required\` / \`controller_required\` | 400 | Missing body field |
| \`did_network_mismatch\` | 400 | The \`did\` names a different network than the host |
| \`did_already_exists\`, \`invalid_auth_key_count\`, \`duplicate_key\`, \`service_endpoint_invalid\`, ... | 400-413 | On-chain registry errors, mapped by number. The full list is in [Contract errors](doc:contract-errors) |

## Issuer registry errors

Returned by the \`/contracts/issuer-registry/*\` routes (see [Issuer Registry](doc:api-contract-info)):

| Code | Status | Meaning |
|------|--------|---------|
| \`contractId_invalid\` | 400 | No \`vc-issuer-registry\` contract is configured on this instance (the case on both public networks today) |
| \`issuer_not_found\` | 404 | The issuer was never registered or was removed |
| \`issuer_already_exists\` | 409 | The issuer is already registered |
| \`issuer_registry_not_initialized\` | 503 | The registry contract has no admin yet |
| \`invalid_issuer_metadata\` | 400 | \`name\`, \`did\` or \`url\` is malformed or too long |

## Rate limiting

Requests are limited per API key over a sliding 60-second window, with separate read and write buckets by role (see **[API Overview](doc:api-overview)** for the table).

| Code | Status | Notes |
|------|--------|-------|
| \`rate_limit_exceeded\` | 429 | Read bucket exhausted; wait \`Retry-After\` seconds |
| \`write_rate_limit_exceeded\` | 429 | Write bucket exhausted |
| \`rate_limit_unavailable\` | 503 | The rate limiter backend is down; retry later |

Watch the \`X-RateLimit-*\` and \`X-WriteRateLimit-*\` headers to pace clients proactively.

## Prepare/Submit errors

| Code | Status | Meaning & what to try |
|------|--------|-----------------------|
| \`signed_xdr_invalid\` | 400 | The submitted \`signedXdr\` cannot be parsed. **Try:** sign the exact \`xdr\` returned by prepare, with the returned network passphrase. |
| \`simulation_error\` | 400 | Soroban simulation failed while preparing; the message includes the on-chain reason (often a contract error, see below). |
| \`tx_submit_error\` | 500 | Submission to the network failed. **Try:** retry with the same \`Idempotency-Key\`. |

## Contract errors over HTTP

When a Soroban contract rejects the operation, the API maps \`Error(Contract, #N)\` to a stable code and a fitting HTTP status:

| Code | Status | On-chain cause |
|------|--------|----------------|
| \`vault_already_exists\` | 409 | Vault already deployed at that owner + salt |
| \`vault_revoked\` | 410 | Vault was revoked; writes blocked |
| \`vault_not_initialized\` | 404 | No vault for this owner yet |
| \`vc_not_found\` | 404 | No credential with that \`vcId\` |
| \`vc_already_exists\` | 409 | \`vcId\` already used in this vault |
| \`vc_already_revoked\` | 409 | Credential is already revoked |
| \`issuer_not_authorized\` | 403 | Issuer is blocked (denied) for this vault |
| \`invalid_vault_contract\` | 400 | \`vaultContract\` does not match the called vault |
| \`vault_full\` | 409 | Vault reached its max active credentials |
| \`input_too_long\` | 413 | A field exceeds its on-chain cap |
| \`batch_too_large\` / \`batch_empty\` | 400 | Batch size outside 1 to 5 |
| \`issuer_list_too_long\` | 400 | Denied-issuer list is full (1,000) |
| \`fee_out_of_bounds\` | 400 | Batch fee total overflowed |
| \`contract_not_initialized\` | 503 | Contract state missing; check the network |
| \`no_pending_admin\` | 404 | Admin accept without a pending nomination |
| \`issuer_already_authorized\` | 409 | Legacy code kept for older vaults |
| \`not_authorized_sponsor\` | 403 | Legacy sponsor allow-list code kept for older vaults |
| \`parent_vc_invalid\` | 400 | Legacy linked-issuance code kept for older vaults |
| \`limit_too_large\` | 400 | Pagination \`limit\` above 200 |
| \`invalid_fee_amount\` | 400 | A fee value is negative or out of range |

For the underlying on-chain semantics (and USDC/XLM fee failures like missing trustlines), see **[Contract errors](doc:contract-errors)**.

## Idempotent retries

Contract write routes accept an \`Idempotency-Key\` header (up to 200 chars; longer returns \`400 bad_request\`). The first response for a key is cached for 24 hours; retries replay it with the \`Idempotency-Replayed: true\` header. \`5xx\` responses are never cached, so a retry after \`tx_submit_error\` runs again. Use it to make submit retries safe after timeouts. If the API instance has no Redis, the header is ignored.
    `,
};
