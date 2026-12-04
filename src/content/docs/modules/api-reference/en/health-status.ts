import type { DocPage } from "@/@types/docs";

export const healthStatus: DocPage = {
  slug: "api-health-status",
  title: "Health & Status",
  section: "API Reference",
  tocItems: ["Health Check", "Network Configuration"],
  content: `
# Health & Status Endpoints

Endpoints for checking API health and retrieving network configuration.

## Health Check

### GET /health

Checks the API status. No authentication required.

**Response:**

\`\`\`json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "service": "ACTA API"
}
\`\`\`

**Example:**

\`\`\`bash
curl https://sandbox-api.acta.build/health
\`\`\`

:::health-try:::

## Network Configuration

### GET /config

Gets public network configuration. **No authentication required** (public bootstrap endpoint, not rate limited).

**Response:**

\`\`\`json
{
  "rpcUrl": "https://soroban-testnet.stellar.org",
  "networkPassphrase": "Test SDF Network ; September 2015",
  "networkType": "testnet",
  "factoryContractId": "C...",
  "vaultWasmHash": "2bd0323a...",
  "didStellarRegistryId": "C...",
  "didStellarRegistryVersion": "0.3.0",
  "didRegisterSponsoredSupported": true,
  "actaContractId": "C..."
}
\`\`\`

- **factoryContractId**: the \`vc-vault-factory\` contract id for this network.
- **networkType**: \`testnet\` or \`mainnet\`.
- **vaultWasmHash**: the \`vc-vault\` template WASM hash deployed by the factory.
- **didStellarRegistryId**: the \`did:stellar\` registry contract id used to resolve issuer DIDs.
- **didStellarRegistryVersion**: version of that registry contract (testnet \`0.3.0\`, mainnet \`0.2.0\` today).
- **didRegisterSponsoredSupported**: \`true\` when \`POST /contracts/did/register-sponsored\` is available on this network (testnet only today).
- **actaContractId**: back-compat alias of \`factoryContractId\`.

**Example:**

\`\`\`bash
curl https://sandbox-api.acta.build/config
\`\`\`
    `,
};
