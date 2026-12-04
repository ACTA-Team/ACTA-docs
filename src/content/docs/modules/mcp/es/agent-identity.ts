import type { DocPage } from "@/@types/docs";

export const agentIdentity: DocPage = {
  slug: "agent-identity",
  title: "Identidad para Agentes de IA",
  section: "IA",
  tocItems: [
    "El problema",
    "Los primitivos de ACTA aplicados a agentes",
    "Anatomía de una credencial de agente",
    "Patrones de integración",
    "Consideraciones de seguridad",
    "Qué existe hoy y qué no",
  ],
  content: `
# Identidad para agentes de IA

A medida que los agentes de IA actúan de forma más autónoma (llaman APIs, mueven fondos, hablan con otros agentes), aparece una pregunta de confianza: **¿cómo prueba un agente quién es, quién lo opera y qué tiene permitido hacer?** ACTA aborda esto con los mismos primitivos que usa para personas y organizaciones.

> Esta página es conceptual y describe patrones. Los primitivos que menciona (DIDs, bóvedas, credenciales y consultas de estado on-chain) existen hoy en ACTA; el empaquetado específico para agentes es un patrón de integración, no un endpoint nuevo. La sección **Qué existe hoy y qué no**, al final, detalla los límites con precisión.

## El problema

Una API key identifica a un cliente, pero no dice nada verificable sobre el agente detrás de ella: quién lo desplegó, bajo qué organización opera, qué alcance tiene o si sigue autorizado. Cuando dos agentes interactúan, o cuando un servicio recibe la petición de un agente, hace falta una prueba **portátil y verificable**, no una confianza implícita en una credencial compartida.

## Los primitivos de ACTA aplicados a agentes

- **DID (\`did:stellar\`):** el agente obtiene un identificador descentralizado propio, independiente de cualquier plataforma. Es su "quién" verificable. Ver [DID](/es/did-overview).
- **Credenciales verificables:** el operador (una persona u organización con su propio \`did:stellar\`) emite credenciales cuyo \`credentialSubject.id\` es el DID del agente, declarando su rol y permisos.
- **Bóveda:** la credencial se escribe en la bóveda de la cuenta Stellar del agente, donde se puede leer y revocar. Ver [useVault](/es/useVault).

La cadena de confianza queda: **el \`did:stellar\` del operador emitió una credencial para el DID del agente, y su estado on-chain dice si sigue vigente.** ACTA exige al emitir que el DID del emisor resuelva y esté controlado por la cuenta que firma. Al momento del uso, un verificador consulta el estado con la ruta abierta \`POST /contracts/vault/verify-vc\` o leyendo el contrato de la bóveda en el ledger de Stellar.

## Anatomía de una credencial de agente

Una credencial de agente típicamente declara:

- **subject:** el DID del agente.
- **issuer:** el DID del operador (persona u organización responsable).
- **claims:** rol o propósito, alcance de permisos, límites (por ejemplo, montos o dominios) y, opcionalmente, una fecha \`validUntil\`.
- **estado:** \`valid\`, \`revoked\` o \`invalid\` on-chain, comprobable en el momento del uso.

Esto convierte "confía en este agente" en algo comprobable: quién responde por él, qué puede hacer y si eso sigue siendo cierto. Las fechas dentro de la credencial son datos: ACTA las guarda pero no las hace cumplir, así que el verificador debe comparar \`validUntil\` con la hora actual por su cuenta.

## Patrones de integración

1. **Onboarding del agente:** al desplegar un agente, crea su DID y emite una credencial inicial desde el DID del operador con el alcance mínimo necesario.
2. **Presentación:** el agente le indica al servicio o agente con el que interactúa dónde está su credencial (dirección dueña de la bóveda e id de la credencial), o la comparte con un enlace para compartir. Hoy ACTA no tiene formato de presentación ni pruebas derivadas.
3. **Verificación:** el verificador consulta el estado on-chain, resuelve el \`did:stellar\` del emisor y revisa el alcance y las fechas de la credencial antes de actuar. Ver [Verificar Credenciales](/es/verify-credentials).
4. **Rotación y revocación:** si el agente se compromete o cambia su alcance, el operador revoca o reemite. Una revocación es visible para toda consulta de estado hecha después de que queda on-chain.

## Consideraciones de seguridad

- **Mínimo privilegio:** emite el alcance más acotado posible. Prefiere reemitir antes que credenciales de larga vida, y revoca la anterior, porque una fecha de expiración por sí sola no detiene a un verificador que no la revisa.
- **Separación de llaves:** la llave de firma del operador nunca debe vivir dentro del agente. El agente porta credenciales, no la capacidad de emitirlas.
- **Sin autonomía en operaciones sensibles:** emitir, revocar o firmar transacciones de valor debe requerir aprobación del operador, no quedar en el bucle autónomo del modelo.
- **Auditabilidad:** registra qué credencial presentó el agente en cada acción relevante.

## Qué existe hoy y qué no

**Disponible hoy:** DIDs \`did:stellar\` para operadores y agentes, emisión en la bóveda del agente con verificación del DID del emisor, revocación y consultas de estado abiertas (\`verify-vc\` o lectura directa del contrato de la bóveda).

**No disponible hoy:**

- ACTA no adjunta una prueba criptográfica (firma) al documento de la credencial. La autenticidad viene del registro de emisión on-chain y de la verificación del DID del emisor al emitir, no de una firma que un verificador pueda comprobar offline.
- No hay presentaciones verificables, divulgación selectiva ni pruebas derivadas.
- Ni el contrato ni la API hacen cumplir las fechas de expiración dentro de la credencial.

Son patrones de integración que puedes construir sobre los primitivos actuales, no funciones de la plataforma. Para empezar, lee [DID](/es/did-overview) y [Verificar Credenciales](/es/verify-credentials), y usa [Recetas de prompts](/es/ai-prompts) para que tu asistente te guíe con la documentación oficial.
  `,
};
