import type { DocPage } from "@/@types/docs";

export const useVaultRead: DocPage = {
  slug: "useVaultRead",
  title: "useVaultRead",
  section: "Credentials SDK",
  tocItems: [
    "Function",
    "listVcIds",
    "Arguments",
    "Return Value",
    "Example",
    "getVc",
    "verifyVc",
    "Notes",
  ],
  content: `
# useVaultRead

Hook for reading vault data: list credential IDs, get credentials, verify credentials.

## Function

\`\`\`ts
useVaultRead(): {
  listVcIds: (args: ListVcIdsArgs) => Promise<string[]>;
  getVc: (args: GetVcArgs) => Promise<unknown | null>;
  verifyVc: (args: VerifyVcArgs) => Promise<VaultVerifyVcResponse>;
}
\`\`\`

## listVcIds

Lists credential IDs owned by an owner.

### Arguments

\`\`\`ts
{
  owner: string;                   // Stellar public key of the owner
  contractId?: string;             // Accepted for compatibility, ignored by the API
}
\`\`\`

### Return Value

- \`Promise<string[]>\`: Array of credential IDs

### Example

\`\`\`ts
import { useVaultRead } from "@acta-team/credentials";

const { listVcIds } = useVaultRead();

const vcIds = await listVcIds({
  owner: "G..."
});
// vcIds: ["credential-1", "credential-2", ...]
\`\`\`

## getVc

Gets a credential from the vault.

### Arguments

\`\`\`ts
{
  owner: string;                   // Stellar public key of the owner
  vcId: string;                    // Unique credential identifier
  contractId?: string;             // Accepted for compatibility, ignored by the API
}
\`\`\`

### Return Value

- \`Promise<unknown | null>\`: Credential data or \`null\` if not found

### Example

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

Verifies the status of a credential in the vault.

### Arguments

\`\`\`ts
{
  owner: string;                   // Stellar public key of the owner
  vcId: string;                    // Unique credential identifier
  contractId?: string;             // Accepted for compatibility, ignored by the API
}
\`\`\`

### Return Value

\`\`\`ts
Promise<{
  status: "valid" | "revoked" | "invalid" | "unknown";
  since?: string;                  // ISO date since when it's been in that state (optional)
}>
\`\`\`

### Example

\`\`\`ts
import { useVaultRead } from "@acta-team/credentials";

const { verifyVc } = useVaultRead();

const verification = await verifyVc({
  owner: "G...",
  vcId: "credential-123"
});

console.log(\`Status: \${verification.status}\`); // "valid", "revoked", "invalid" or "unknown"
if (verification.since) {
  console.log(\`Since: \${verification.since}\`);
}
\`\`\`

## Notes

- All these operations are **read-only** and do not require signing transactions
- They do require a valid API key; \`listVcIds\` and \`getVc\` only work for the owner bound to your API key (the API enforces ownership), while \`verifyVc\` works for any owner
- Methods automatically handle different API response formats
- \`getVc\` returns \`null\` if the credential does not exist in the vault
- The hooks always read the owner's **canonical vault**. They do not take \`userSalt\`, and the API ignores \`contractId\`, so a vault created with a non-default salt cannot be read through the SDK; call \`POST /contracts/vault/get-vc\` (or \`list-vc-ids\`, \`verify-vc\`) directly with \`userSalt\`
- \`verifyVc\` returns the credential's on-chain status: \`valid\`, \`revoked\` or \`invalid\`, plus \`unknown\` when the contract result cannot be parsed. The SDK's TypeScript type currently declares only \`"valid" | "revoked"\`, so handle the other values defensively
- These reads go through the API's write rate-limit stack: each call also counts against the key's write limit
    `,
};
