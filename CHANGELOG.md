# Changelog

All notable changes to the ACTA documentation site (`docs.acta.build`) are
documented in this file. The site hosts the API Reference, SDK, dApp,
Contracts, and MCP docs for ACTA on Stellar.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.2.0] - 2026-12-04 - Sync with acta-api 1.2.0, SDK 1.1.10, registry 0.3.0

Brings every module in line with what is live on `sandbox-api.acta.build` and
`production-api.acta.build`. English, Spanish and French kept in sync.

### Changed

- **API Reference**: issue and batch-issue bind the `issuer` (not the `owner`)
  to the key's wallet; `sourcePublicKey` optional where the API defaults it;
  `/contracts/version` takes only `owner`; `/config` shows
  `didStellarRegistryVersion` and `didRegisterSponsoredSupported`; rate limits
  add the `custom` role and note that POST reads count against the write limit;
  idempotency caveats; `/api/{network}` and `/v1` prefixes; wallet session
  tokens; push limitation documented.
- **Errors**: removed `network_mismatch`; added `invalid_json`,
  `payload_too_large`, `insufficient_scope`, sponsored DID, issuer registry and
  missing vault codes.
- **API keys**: up to 5 active per wallet per network, no expiry, minted by
  acta-backend after a wallet signature, stored in localStorage by the dApp.
- **SDK**: network detection recognizes `production`; sponsored vault needs the
  `sponsor` scope, not an admin key; `EphemeralIssuerStorageError` on servers
  without storage; sponsored DID helpers (`useSponsoredDid`,
  `registerSponsoredDid`); `contractId` is ignored by the API.
- **DID**: testnet registry is `CAJQFHGA...` v0.3.0; `register_sponsored`,
  admin handover, error #22, controller lookup endpoint; fixed the submit,
  `ActaDidClient` and proof-of-control examples; library default caveat.
- **Contracts**: registry versions per network and precise error descriptions.
- **dApp**: xBull, wallet sign-in, two services (credentials API and
  acta-backend), Authorize page, notifications modal, sponsored issuance and
  sponsored vault.
- **Welcome**: acta-backend in the architecture, on-chain encrypted storage,
  current versions and hosts.
- **MCP**: French pages for AI overview, prompts and agent identity; agent
  identity limited to what exists today; `fr` locale listed.

## [0.1.0] - 2026-06-30 - vc-vault-factory v0.4.0 + did:stellar

Brings every doc module from the legacy multi-tenant `vc-vault` (v0.3.0) model
to the v0.4.0 `vc-vault-factory` + single-tenant vault architecture, with
`did:stellar` as the issuer identity. English and Spanish kept in sync.

### Changed

- **API Reference**: single-tenant vaults deployed by the factory and addressed
  by owner (deterministic vault address, optional `userSalt` / `vaultContract`);
  on-chain fees via the factory's `quote_fee`; `did:stellar` issuer with the
  controller / DID binding (`issuerDid_controller_mismatch`); updated `/config`
  shape (`factoryContractId`, `networkType`, `vaultWasmHash`,
  `didStellarRegistryId`, with `actaContractId` as an alias); `revoke` requires
  `owner`; `version` is per-vault (`?owner=`).
- **Issuer model**: documented the deny-by-exception model (issuance open by
  default) with `deny-issuer` / `allow-issuer`; `authorize-issuer` /
  `revoke-issuer` noted as back-compat aliases.
- **SDK**: `denyIssuer` / `allowIssuer`, `userSalt` passthrough, `revoke` sends
  `owner`, new `ConfigResponse` fields, `getOrCreateIssuerIdentity` auto
  onboarding.
- **dApp**: issuance open by default; the "Authorize" page is now "Issuer
  access" (block / unblock); issuing requires a registered `did:stellar`.
- **Contracts / Welcome**: `vc-vault-factory` + single-tenant `vc-vault` v0.4.0
  architecture, with mainnet and testnet contract IDs and the vault template
  hash; contract-errors reframed to the deny model plus an API-level errors
  section.

### Removed

- Docs for endpoints dropped in v0.4.0: issue-linked, get-vc-parent,
  authorize-issuers (batch), authorized-issuers list/count, role-based fee
  tiers, sponsor whitelist (open-to-all / add-sponsor / remove-sponsor), and the
  separate `holder` field on issuance (the holder lives in
  `vcData.credentialSubject.id`).
