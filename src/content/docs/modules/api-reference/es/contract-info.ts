import type { DocPage } from "@/@types/docs";

export const contractInfo: DocPage = {
  slug: "api-contract-info",
  title: "Información del Contrato",
  section: "Referencia API",
  tocItems: [
    "Obtener Versión del Contrato",
    "Comisiones",
    "Parámetros de consulta",
    "Respuesta",
    "Issuer Registry",
  ],
  content: `
# Endpoints de Información del Contrato

Endpoints para recuperar información del contrato.

## Obtener Versión del Contrato

### GET /contracts/version

Devuelve la cadena de versión del contrato de **bóveda** de un owner. Las bóvedas son mono-inquilino, así que la versión es por bóveda: pasa el \`owner\` para que el factory pueda resolver la bóveda a consultar. Solo se lee \`owner\`: el endpoint siempre consulta la bóveda **canónica** del owner (salt por defecto), así que aquí no se puede consultar la versión de una bóveda con salt. **Requiere una API key** (\`X-ACTA-Key\`).

**Parámetros de consulta:**

- \`owner\` (opcional): Dirección del owner (G...) cuya versión de bóveda quieres. Sin él, el endpoint devuelve el id del factory y una nota en lugar de una versión (no existe una versión a nivel de factory).

**Respuesta (con \`owner\`):**

\`\`\`json
{
  "version": "0.4.0"
}
\`\`\`

**Respuesta (sin \`owner\`):**

\`\`\`json
{
  "factory_id": "C...",
  "note": "No factory-level version; pass ?owner= for a vault version."
}
\`\`\`

**Ejemplo:**

\`\`\`bash
curl -H "X-ACTA-Key: your_key" \\
  "https://sandbox-api.acta.build/contracts/version?owner=G..."
\`\`\`

## Comisiones

La comisión de emisión se lee **on-chain desde \`quote_fee\` del factory** únicamente. No hay niveles de comisión por rol: aplica una única comisión estándar, con una comisión personalizada opcional por emisor, ambas resueltas on-chain. La comisión la paga el emisor al momento de emitir (mainnet: 1 USDC por credencial; testnet: 5 XLM). La API no expone un endpoint de niveles de comisión ni acepta un override de comisión.

## Parámetros de consulta

- **owner** (opcional): Dirección del owner de la bóveda (G...); omítelo para obtener el id del factory en lugar de una versión de bóveda

## Respuesta

- **version**: Cadena de versión del contrato de bóveda

## Issuer Registry

La API incluye siete rutas para un contrato opcional **\`vc-issuer-registry\`**, una lista de emisores de confianza curada por un admin, con metadatos \`name\`, \`did\` y \`url\`.

> **No desplegado.** Hoy no hay un contrato \`vc-issuer-registry\` desplegado en testnet ni en mainnet, y la API no trae un id de contrato por defecto. Hasta que un operador configure uno, todas las rutas de abajo responden \`400 contractId_invalid\`. La emisión **no** depende de él: la confianza en un emisor se expresa por bóveda (deny / allow) y mediante \`did:stellar\`.

| Método | Ruta | Quién | Propósito |
|--------|------|-------|-----------|
| \`POST\` | \`/contracts/issuer-registry/issuer\` | key admin | Registrar un emisor. Body: \`issuer\`, \`name\` / \`did\` / \`url\` opcionales, \`sourcePublicKey\` (requerido, el admin del registry) |
| \`PATCH\` | \`/contracts/issuer-registry/issuer/{issuer}/metadata\` | key admin | Sobrescribir \`name\` / \`did\` / \`url\`; conserva \`allowed\`. Body: campos de metadatos, \`sourcePublicKey\` (requerido) |
| \`PATCH\` | \`/contracts/issuer-registry/issuer/{issuer}/allowed\` | key admin | Suspender o restaurar. Body: \`allowed\` (boolean), \`sourcePublicKey\` (requerido) |
| \`DELETE\` | \`/contracts/issuer-registry/issuer/{issuer}\` | key admin | Eliminar el registro. Body: \`sourcePublicKey\` (requerido) |
| \`GET\` | \`/contracts/issuer-registry/issuer/{issuer}\` | cualquier key | Devuelve \`{ allowed, name, did, url }\`, o \`404 issuer_not_found\` |
| \`GET\` | \`/contracts/issuer-registry/issuer/{issuer}/allowed\` | cualquier key | Devuelve \`{ allowed }\`; los emisores desconocidos devuelven \`false\` |
| \`GET\` | \`/contracts/issuer-registry/status\` | cualquier key | Devuelve \`{ admin, version }\` del registry configurado |

Las escrituras usan el flujo prepare/submit habitual. Los códigos de error están en [Errores](doc:api-errors).
    `,
};
