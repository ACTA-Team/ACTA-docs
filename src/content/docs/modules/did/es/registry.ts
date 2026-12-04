import type { DocPage } from "@/@types/docs";

export const registry: DocPage = {
  slug: "did-registry",
  title: "Registro y Resolver",
  section: "DID",
  tocItems: [
    "Registro on-chain",
    "El registro DID",
    "Límites del registro",
    "Operaciones del contrato",
    "Contratos desplegados",
    "Resolver alojado (did.acta.build)",
    "Endpoints",
    "Endpoint de resolución",
    "Endpoints de mutación",
    "Prepare/Submit",
    "Rate limits y errores",
  ],
  content: `
# Registro y Resolver

El estado de cada \`did:stellar\` vive en el contrato Soroban **did-stellar-registry**. El resolver alojado en **\`https://did.acta.build\`** es una conveniencia HTTP sin estado sobre él: resuelve DIDs, prepara XDRs sin firmar y envía los firmados. **No requiere autenticación** y nunca guarda claves.

## Registro on-chain

- Una entrada por DID en **almacenamiento persistente de Soroban**, indexada por el id de 16 bytes del DID.
- **Las lecturas son gratis**: la resolución usa \`getLedgerEntries\` sobre Stellar RPC, sin transacción ni fee.
- El contrato es un *almacén tonto*: persiste exactamente lo que envían \`register\`/\`update\`. Nunca rellena valores por defecto ni inventa claves. Los campos de contabilidad (\`version\`, \`createdLedger\`, \`updatedLedger\`, \`deactivated\`) son del contrato y sobrescriben lo que envíe el llamador.

## El registro DID

| Campo | Tipo | Restricción |
|-------|------|-------------|
| \`controller\` | Dirección Stellar | Cuenta clásica \`G...\` o contrato \`C...\` (smart account) |
| \`authentication\` | \`DidKey[]\` | 1 a 3 claves (mínimo 1 obligatoria) |
| \`assertionMethod\` | \`DidKey[]\` | 0 a 3 claves |
| \`keyAgreement\` | \`DidKey[]\` | 0 o 1 clave |
| \`services\` | \`DidService[]\` | 0 a 3 entradas |
| \`metadataUri\` | string opcional | Solo HTTPS, máx. 255 caracteres |
| \`metadataHash\` | 32 bytes opcional | SHA-256; requiere \`metadataUri\` |
| \`version\` | u32 | Empieza en 1, +1 por mutación |
| \`createdLedger\` / \`updatedLedger\` | u32 | Números de secuencia de ledger |
| \`deactivated\` | bool | Bandera de una sola vía |

\`DidKey\` es \`{ publicKeyMultibase }\`. \`DidService\` es \`{ idSuffix, serviceType, serviceEndpoint }\`, expuesto en el documento como \`{did}#service-{idSuffix}\`.

## Límites del registro

| Límite | Valor |
|--------|-------|
| Longitud del multibase de una clave | máx. 128 caracteres |
| \`idSuffix\` de un servicio | máx. 32 caracteres, \`^[a-z0-9]([a-z0-9-]*[a-z0-9])?$\` |
| \`serviceType\` de un servicio | máx. 64 caracteres, no vacío |
| URLs de servicios / metadata | Solo HTTPS, máx. 255 caracteres |

## Operaciones del contrato

| Operación | Auth | Concurrencia optimista |
|-----------|------|------------------------|
| \`register(did_id, initial_record)\` | Firma \`initial_record.controller\` | No (entrada nueva) |
| \`register_sponsored(sponsor, did_id, initial_record)\` | Firma el \`sponsor\` (el controller no firma) | No (entrada nueva) |
| \`update(did_id, expected_version, next_record)\` | Controller actual | Sí |
| \`transfer_controller(did_id, expected_version, new_controller)\` | Controller actual | Sí |
| \`deactivate(did_id, expected_version)\` | Controller actual | Sí |
| \`get(did_id)\` | Ninguna (lectura) | No |
| \`propose_admin(new_admin)\` / \`accept_admin()\` | Admin actual / admin propuesto | No (traspaso de admin en dos pasos) |
| \`get_admin()\` | Ninguna (lectura) | No |

\`register_sponsored\` existe desde el registro **v0.3.0** (hoy solo en testnet). Permite que un sponsor pague y firme el registro de un DID en nombre de un controller que nunca firma; el sponsor no puede ser el propio controller (error #22). En la API de ACTA se expone como \`POST /contracts/did/register-sponsored\` en testnet; en mainnet la API responde \`501 register_sponsored_unsupported\`, y \`GET /config\` informa \`didRegisterSponsoredSupported\`.

Los códigos de error del contrato están documentados en **[Errores de contrato](doc:contract-errors)** (tabla del registro did:stellar).

## Contratos desplegados

| Red | ID del contrato de registro | Versión |
|-----|------------------------------|---------|
| Testnet | \`CAJQFHGAJR5Q2NMGM7IYGM2KK6FLQXT634XZMGEYKKOYN2E2ONCFRSQK\` | 0.3.0 |
| Mainnet | \`CD6LSWW5ZSXOO5WAIHKQLQ262TW7BPI37PNEVMMA273BAPC65NN2AYXQ\` | 0.2.0 |

Son los registros que usan \`did.acta.build\` y la API de ACTA. Los valores vigentes también se publican en \`https://did.acta.build/.well-known/acta-did-stellar.json\` y en \`GET /config\` de cada host de la API.

> **Valor por defecto de la librería en testnet:** \`@acta-team/did-stellar\` 0.1.2 todavía trae el registro de testnet anterior (\`CB7ATU7...NNZJ\`, v0.1.0) como valor por defecto. Hasta que una nueva versión lo actualice, pasa \`registryContractId\` explícitamente en testnet (ver **[Librería TypeScript](doc:did-library)**). El valor por defecto de mainnet es correcto.

## Resolver alojado (did.acta.build)

- **Sin autenticación** y **sin custodia de claves**: solo maneja XDRs sin firmar y firmados.
- **Multi-red**: un solo despliegue sirve testnet y mainnet, enrutando cada request por la red incluida en el DID.
- Sin estado y escalable horizontalmente; los resultados de resolución se cachean ~30 segundos.

## Endpoints

| Método | Ruta | Propósito |
|--------|------|-----------|
| GET | \`/health\` | Liveness + redes configuradas |
| GET | \`/docs\` | Swagger UI |
| GET | \`/openapi.json\` | Especificación OpenAPI 3.1 |
| GET | \`/.well-known/acta-did-stellar.json\` | Manifiesto de red: ids de registro, factory y API por red |
| GET | \`/1.0/identifiers/{did}\` | Endpoint **DIF Universal Resolver** (resolución W3C) |
| GET | \`/v1/dids/stellar/{did}\` | Registro DID on-chain crudo |
| GET | \`/v1/dids/stellar?controller=G...&network=testnet\` | DIDs controlados por una dirección (desde un índice) |
| POST | \`/v1/dids/stellar\` | Registrar (prepare/submit) |
| POST | \`/v1/dids/stellar/{did}/update\` | Actualizar (prepare/submit) |
| POST | \`/v1/dids/stellar/{did}/transfer\` | Transferir controller (prepare/submit) |
| POST | \`/v1/dids/stellar/{did}/deactivate\` | Desactivar, irreversible (prepare/submit) |
| POST | \`/v1/dids/stellar/submit\` | Enviar cualquier XDR firmado |

## Endpoint de resolución

### GET /1.0/identifiers/{did}

Devuelve el resultado de resolución W3C (\`didDocument\` + \`didDocumentMetadata\` + \`didResolutionMetadata\`). Negociación de contenido: \`application/did+ld+json\` (por defecto, con \`@context\`) o \`application/did+json\`.

\`\`\`bash
curl https://did.acta.build/1.0/identifiers/did:stellar:testnet:znfxngsh46vkyqu6inrx4omphi
\`\`\`

| Estado | Significado |
|--------|-------------|
| 200 | DID activo resuelto |
| 400 | DID inválido (\`didResolutionMetadata.error: "invalidDid"\`) |
| 404 | No registrado |
| 410 | Desactivado (documento tombstone) |
| 502 | RPC de Stellar inaccesible |

### GET /v1/dids/stellar/{did}

Devuelve el registro on-chain crudo sin envoltura W3C: \`{ did, didId, record: { controller, authentication, assertionMethod, keyAgreement, services, version, createdLedger, updatedLedger, deactivated } }\`. Úsalo para leer la \`version\` actual antes de un update, o el \`controller\` directamente.

### GET /v1/dids/stellar?controller=...&network=...

Lista los DIDs cuyo controller on-chain es la dirección \`G...\` o \`C...\` indicada, a partir de un índice que el servicio mantiene sincronizado con el registro. Ambos parámetros son obligatorios. Respuesta: \`{ controller, network, count, dids: [{ did, didId, version, deactivated, createdLedger, updatedLedger }], index: { verified, fromLedger, toLedger, syncedAt } }\`. Úsalo antes de registrar para no acuñar un DID duplicado para la misma wallet. Mientras el índice aún se está llenando responde \`503 index_warming\` con \`Retry-After\`.

## Endpoints de mutación

Todas las mutaciones son POST y siguen el mismo patrón **prepare/submit** usado en todo ACTA.

**Registrar (prepare):**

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

Respuesta: \`{ "xdr": "...", "network": "testnet", "networkPassphrase": "..." }\`

**Submit** (después de firmar con la wallet controller):

\`\`\`bash
curl -X POST https://did.acta.build/v1/dids/stellar/submit \\
  -H "Content-Type: application/json" \\
  -d '{ "signedXdr": "AAAA...", "network": "testnet" }'
\`\`\`

\`network\` (\`"testnet"\` o \`"mainnet"\`) es **obligatorio** en submit: no hay DID en la ruta del cual inferirlo, así que un cuerpo sin él falla con \`network_invalid\`.

Respuesta: \`{ "txId": "..." }\`

- **Update**: \`POST /v1/dids/stellar/{did}/update\` con \`{ expectedVersion, sourcePublicKey, record }\`. Reemplazo completo del registro; una versión desactualizada devuelve \`409 version_mismatch\`.
- **Transfer**: \`POST /v1/dids/stellar/{did}/transfer\` con \`{ expectedVersion, newController, sourcePublicKey }\`.
- **Deactivate**: \`POST /v1/dids/stellar/{did}/deactivate\` con \`{ expectedVersion, sourcePublicKey }\`. Después el DID se resuelve con \`410\`.

## Prepare/Submit

El modo lo decide el cuerpo: con \`signedXdr\` presente, la ruta envía; sin él, la ruta valida y devuelve el \`xdr\` sin firmar más la passphrase de la red. La wallet Stellar del controller firma el sobre de la transacción; las claves DID dentro del registro son material aparte (firman credenciales y challenges de Proof of Control, nunca la transacción de registro).

## Rate limits y errores

- Rate limit por IP: **120 requests por 60 segundos** por defecto, con headers \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` y \`Retry-After\`; el \`429\` devuelve \`{ "code": "rate_limited" }\`.
- Cada error usa un sobre estable \`{ code, message, details? }\` donde \`code\` es un string legible por máquina compartido con la librería TypeScript (p. ej. \`did_invalid\`, \`did_already_exists\`, \`version_mismatch\`, \`did_deactivated\`, \`tx_submission_failed\`). Ramifica por \`code\`, nunca por \`message\`.
- Las requests llevan un header de correlación \`X-Request-ID\`, devuelto en las respuestas.
    `,
};
