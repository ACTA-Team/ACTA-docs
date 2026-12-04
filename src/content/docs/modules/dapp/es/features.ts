import type { DocPage } from "@/@types/docs";

export const features: DocPage = {
  slug: "dapp-features",
  title: "Funcionalidades",
  section: "dApp",
  tocItems: [
    "Emitir Credenciales",
    "Plantillas de Credenciales",
    "Gestión de Bóveda",
    "Compartir Credenciales",
    "Acceso de Emisores",
    "Gestión de API Keys",
    "Notificaciones",
    "Configuración",
  ],
  content: `
# Funcionalidades del dApp

Vista de las funcionalidades documentadas disponibles en el dApp de ACTA.

## Emitir Credenciales

Crea y emite credenciales verificables a una dirección de wallet Stellar. Emitir requiere una identidad de emisor **did:stellar** registrada y resoluble (no una simple dirección de wallet) y cobra una tarifa on-chain pagada por el emisor (mainnet: 1 USDC por credencial; testnet: 5 XLM).

### Cómo Emitir

1. Navega a **Issue** en el sidebar
2. Elige una **plantilla** y completa sus campos:
   - **Destinatario**: Dirección de wallet Stellar (G...) cuya bóveda recibirá la credencial
   - **Campos de la plantilla**: La información de la credencial, definida por la plantilla
3. Haz clic en **Issue Credential**
4. Firma la transacción

La credencial se:
- Almacena automáticamente en la bóveda del destinatario
- Marca como válida on-chain
- Hace disponible para verificación

### Emisión patrocinada (códigos de emisión)

Algunas plantillas requieren un **código de emisión** entregado por ACTA, que se valida contra acta-backend. Están pensadas para destinatarios que solo tienen una wallet, así que el emisor patrocina su incorporación: si hace falta, el dApp registra el did:stellar del destinatario y crea su bóveda (el emisor firma y paga) antes de emitir la credencial.

## Plantillas de Credenciales

El formulario de emisión está basado en plantillas, así que nunca tienes que escribir JSON en crudo:

- **Plantillas integradas**: esquemas listos para usar como certificados de curso, asistencia a eventos, membresías, credenciales de empleado, recibos de pago, verificación KYC, pases de acceso, insignias de habilidades, garantías, registros de escrow y de contribución, además de certificados de programas específicos (Impacta, TEC / FUNDATEC, Club Digital) que requieren código de emisión
- **Plantillas personalizadas**: construye tu propia plantilla con los campos que necesites; las plantillas personalizadas se guardan localmente en tu navegador y siempre incluyen los campos base (DID del sujeto, fecha de emisión, expiración)

## Gestión de Bóveda

Tu bóveda es tu almacenamiento personal de credenciales. Cada wallet tiene una bóveda aislada.

### Bóveda Patrocinada

En **Advanced**, dentro de la página de la bóveda, puedes crear una **bóveda patrocinada**: una bóveda para otra wallet, donde tu cuenta firma y paga la transacción on-chain y la otra wallet es la dueña. El dueño ya debe tener un did:stellar registrado, porque la bóveda queda ligada al DID de su dueño.

### Ver Credenciales

1. Ve a la sección **Vault** o **Credentials**
2. Ve todas las credenciales almacenadas en tu bóveda
3. Usa búsqueda y filtros para encontrar credenciales específicas

### Acciones de Credenciales

- **Compartir** - Crear un enlace compartible con divulgación selectiva de campos
- **Revocar** - Revocar una credencial si es necesario

Para verificar una credencial, abre su página pública (\`/credential/[id]\`, la página a la que apunta un enlace de compartir), que comprueba el estado on-chain.

## Compartir Credenciales

Comparte credenciales eligiendo qué campos revelar.

### Flujo de Compartición

1. Ve a tu **Vault** y selecciona una credencial
2. Haz clic en **Share**
3. Elige qué campos revelar (selecciona todos o elige individualmente)
4. Copia el enlace de compartir o escanea el **código QR** generado

El enlace de compartir abre una **página pública de verificación** - no se necesita wallet ni cuenta. La página muestra solo los campos revelados y siempre comprueba el estado de la credencial **on-chain**, así que una credencial revocada aparece como revocada incluso a través de un enlace antiguo. Los enlaces de compartir expiran tras un tiempo limitado (7 días por defecto).

## Acceso de Emisores

La emisión está abierta por defecto: cualquiera puede emitir credenciales a tu bóveda a menos que lo bloquees. Usa esta sección para bloquear a los emisores que quieras detener y desbloquearlos luego para restaurar su acceso.

### Bloquear un Emisor

1. Ve a **Authorize** en el sidebar (la página se titula **Issuer access**)
2. Ingresa la dirección Stellar (\`G...\`) del emisor que quieres bloquear
3. Haz clic en **Block Issuer**
4. Firma la transacción

### Gestionar Emisores Bloqueados

- Ver todos los emisores bloqueados
- Desbloquear un emisor para restaurar su acceso
- Cualquiera puede emitir hacia ti a menos que lo bloquees (denegación por excepción)

## Gestión de API Keys

Crea y gestiona API keys para acceso programático a la API de ACTA.

### Crear API Key

1. Navega a la sección **API Keys**
2. Elige la red (Testnet o Mainnet)
3. Ingresa un nombre para tu API key (opcional)
4. Haz clic en **Create API Key** y firma la solicitud con tu wallet
5. **Guarda la key inmediatamente** - no se mostrará de nuevo

Las keys las crea acta-backend y quedan ligadas a la wallet que firmó. Las API keys tienen:
- **Rol estándar** - Acceso a endpoints públicos
- **Sin expiración** - Las keys de autoservicio no expiran
- **Específicas de red** - Keys separadas para testnet y mainnet
- **Hasta 5 keys activas por wallet por red** - crear otra key no afecta las que ya tienes
- **Guardadas en tu navegador** - el dApp conserva la key por wallet y red en el almacenamiento local, así que sobrevive al cerrar la pestaña; **Forget key** la quita de este navegador

### Usar API Keys

Usa tu API key en solicitudes a la API:

\`\`\`
X-ACTA-Key: tu_api_key_aqui
\`\`\`

Consulta la [Referencia API](doc:api-overview) para todos los endpoints disponibles.

## Notificaciones

El dApp incluye notificaciones dentro de la aplicación: abre **Notifications** en el sidebar (con un contador de no leídas) para ver eventos de tu wallet, como recibir una nueva credencial. Puedes marcar las notificaciones como leídas individualmente o todas a la vez.

## Configuración

La sección **Settings** (también disponible como overlay) incluye:

- **Cuenta**: tu dirección de wallet, un enlace a stellar.expert, el **cambio de red** (testnet / mainnet), un acceso a tus API keys y la dirección de tu **contrato de bóveda** en la red actual
- **Notificaciones**: tus preferencias de notificación
- **Idioma**: inglés, español o francés
- **Acerca de**: versión y enlaces a la documentación, Discord y GitHub
    `,
};
