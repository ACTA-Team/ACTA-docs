import type { DocPage } from "@/@types/docs";

export const useVaultRead: DocPage = {
  slug: "useVaultRead",
  title: "useVaultRead",
  section: "Credentials SDK",
  tocItems: [
    "Función",
    "listVcIds",
    "Argumentos",
    "Valor de retorno",
    "Ejemplo",
    "getVc",
    "verifyVc",
    "Notas",
  ],
  content: `
# useVaultRead

Hook para leer datos de la bóveda: listar IDs de credenciales, obtener credenciales, verificar credenciales.

## Función

\`\`\`ts
useVaultRead(): {
  listVcIds: (args: ListVcIdsArgs) => Promise<string[]>;
  getVc: (args: GetVcArgs) => Promise<unknown | null>;
  verifyVc: (args: VerifyVcArgs) => Promise<VaultVerifyVcResponse>;
}
\`\`\`

## listVcIds

Lista los IDs de credenciales de un propietario.

### Argumentos

\`\`\`ts
{
  owner: string;                   // Clave pública Stellar del propietario
  contractId?: string;             // Aceptado por compatibilidad, la API lo ignora
}
\`\`\`

### Valor de retorno

- \`Promise<string[]>\`: array de IDs de credenciales

### Ejemplo

\`\`\`ts
import { useVaultRead } from "@acta-team/credentials";

const { listVcIds } = useVaultRead();

const vcIds = await listVcIds({
  owner: "G..."
});
// vcIds: ["credential-1", "credential-2", ...]
\`\`\`

## getVc

Obtiene una credencial desde la bóveda.

### Argumentos

\`\`\`ts
{
  owner: string;                   // Clave pública Stellar del propietario
  vcId: string;                    // Identificador único de la credencial
  contractId?: string;             // Aceptado por compatibilidad, la API lo ignora
}
\`\`\`

### Valor de retorno

- \`Promise<unknown | null>\`: datos de la credencial o \`null\` si no existe  

### Ejemplo

\`\`\`ts
import { useVaultRead } from "@acta-team/credentials";

const { getVc } = useVaultRead();

const vc = await getVc({
  owner: "G...",
  vcId: "credential-123"
});

if (vc) {
  console.log("Credencial encontrada:", vc);
} else {
  console.log("Credencial no encontrada");
}
\`\`\`

## verifyVc

Verifica el estado de una credencial en la bóveda.

### Argumentos

\`\`\`ts
{
  owner: string;                   // Clave pública Stellar del propietario
  vcId: string;                    // Identificador único de la credencial
  contractId?: string;             // Aceptado por compatibilidad, la API lo ignora
}
\`\`\`

### Valor de retorno

\`\`\`ts
Promise<{
  status: "valid" | "revoked" | "invalid" | "unknown";
  since?: string;                  // Fecha ISO desde cuándo tiene ese estado (opcional)
}>
\`\`\`

### Ejemplo

\`\`\`ts
import { useVaultRead } from "@acta-team/credentials";

const { verifyVc } = useVaultRead();

const verification = await verifyVc({
  owner: "G...",
  vcId: "credential-123"
});

console.log(\`Estado: \${verification.status}\`); // "valid", "revoked", "invalid" o "unknown"
if (verification.since) {
  console.log(\`Desde: \${verification.since}\`);
}
\`\`\`

## Notas

- Todas estas operaciones son **solo lectura** y no requieren firmar transacciones
- Sí requieren una API key válida; \`listVcIds\` y \`getVc\` solo funcionan para el propietario ligado a tu API key (la API hace cumplir la propiedad), mientras que \`verifyVc\` funciona para cualquier propietario
- Los métodos manejan automáticamente distintos formatos de respuesta de la API
- \`getVc\` devuelve \`null\` si la credencial no existe en la bóveda
- Los hooks siempre leen la **bóveda canónica** del propietario. No aceptan \`userSalt\` y la API ignora \`contractId\`, así que una bóveda creada con un salt no predeterminado no se puede leer con el SDK; llama a \`POST /contracts/vault/get-vc\` (o \`list-vc-ids\`, \`verify-vc\`) directamente con \`userSalt\`
- \`verifyVc\` devuelve el estado on-chain de la credencial: \`valid\`, \`revoked\` o \`invalid\`, más \`unknown\` cuando el resultado del contrato no se puede interpretar. El tipo TypeScript del SDK hoy declara solo \`"valid" | "revoked"\`, así que maneja los otros valores de forma defensiva
- Estas lecturas pasan por la pila de rate limit de escritura de la API: cada llamada también cuenta contra el límite de escritura de la key
    `,
};
