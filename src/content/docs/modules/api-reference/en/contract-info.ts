import type { DocPage } from "@/@types/docs";

export const contractInfo: DocPage = {
  slug: "api-contract-info",
  title: "Contract Info",
  section: "API Reference",
  tocItems: [
    "Get Contract Version",
    "Fees",
    "Query Parameters",
    "Response",
    "Issuer Registry",
  ],
  content: `
# Contract Info Endpoints

Endpoints for retrieving contract information.

## Get Contract Version

### GET /contracts/version

Returns the version string of an owner's **vault** contract. Vaults are single-tenant, so the version is per-vault: pass the \`owner\` so the factory can resolve the vault to query. Only \`owner\` is read: the endpoint always queries the owner's **canonical** vault (default salt), so a salted vault's version cannot be queried here. **Requires an API key** (\`X-ACTA-Key\`).

**Query Parameters:**

- \`owner\` (optional): Vault owner address (G...) whose vault version you want. Without it, the endpoint returns the factory id and a note instead of a version (there is no factory-level version).

**Response (with \`owner\`):**

\`\`\`json
{
  "version": "0.4.0"
}
\`\`\`

**Response (without \`owner\`):**

\`\`\`json
{
  "factory_id": "C...",
  "note": "No factory-level version; pass ?owner= for a vault version."
}
\`\`\`

**Example:**

\`\`\`bash
curl -H "X-ACTA-Key: your_key" \\
  "https://sandbox-api.acta.build/contracts/version?owner=G..."
\`\`\`

## Fees

The issuance fee is read **on-chain from the factory's \`quote_fee\`** only. There are no role-based fee tiers: a single standard fee applies, with an optional per-issuer custom fee, both resolved on-chain. The fee is paid by the issuer at issuance time (mainnet: 1 USDC per credential; testnet: 5 XLM). The API does not expose a fee-tier endpoint and does not accept a fee override.

## Query Parameters

- **owner** (optional): Vault owner address (G...); omit to get the factory id instead of a vault version

## Response

- **version**: Vault contract version string

## Issuer Registry

The API ships seven routes for an optional **\`vc-issuer-registry\`** contract, an admin-curated list of trusted issuers with \`name\`, \`did\` and \`url\` metadata.

> **Not deployed.** No \`vc-issuer-registry\` contract is deployed on testnet or mainnet today, and the API ships no default contract id. Until an operator configures one, every route below answers \`400 contractId_invalid\`. Issuance does **not** depend on it: issuer trust is expressed per vault (deny / allow) and through \`did:stellar\`.

| Method | Path | Who | Purpose |
|--------|------|-----|---------|
| \`POST\` | \`/contracts/issuer-registry/issuer\` | admin key | Register an issuer. Body: \`issuer\`, optional \`name\` / \`did\` / \`url\`, \`sourcePublicKey\` (required, the registry admin) |
| \`PATCH\` | \`/contracts/issuer-registry/issuer/{issuer}/metadata\` | admin key | Overwrite \`name\` / \`did\` / \`url\`; keeps \`allowed\`. Body: metadata fields, \`sourcePublicKey\` (required) |
| \`PATCH\` | \`/contracts/issuer-registry/issuer/{issuer}/allowed\` | admin key | Suspend or restore. Body: \`allowed\` (boolean), \`sourcePublicKey\` (required) |
| \`DELETE\` | \`/contracts/issuer-registry/issuer/{issuer}\` | admin key | Remove the record. Body: \`sourcePublicKey\` (required) |
| \`GET\` | \`/contracts/issuer-registry/issuer/{issuer}\` | any key | Returns \`{ allowed, name, did, url }\`, or \`404 issuer_not_found\` |
| \`GET\` | \`/contracts/issuer-registry/issuer/{issuer}/allowed\` | any key | Returns \`{ allowed }\`; unknown issuers return \`false\` |
| \`GET\` | \`/contracts/issuer-registry/status\` | any key | Returns \`{ admin, version }\` of the configured registry |

The writes use the usual prepare/submit flow. Error codes are listed in [Errors](doc:api-errors).
    `,
};
