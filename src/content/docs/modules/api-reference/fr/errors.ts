import type { DocPage } from "@/@types/docs";

export const errors: DocPage = {
  slug: "api-errors",
  title: "Erreurs",
  section: "Référence API",
  tocItems: [
    "Enveloppe d'erreur",
    "Codes de statut HTTP",
    "Authentification et autorisation",
    "Erreurs de validation",
    "Erreurs de DID émetteur",
    "Erreurs du corps de requête",
    "Erreurs d'enregistrement de DID sponsorisé",
    "Erreurs de l'issuer registry",
    "Rate limiting",
    "Erreurs Prepare/Submit",
    "Erreurs de contrat via HTTP",
    "Nouvelles tentatives idempotentes",
  ],
  content: `
# Erreurs

Chaque erreur renvoyée par l'API ACTA utilise une enveloppe JSON unique avec un code stable et lisible par machine. Branchez votre logique sur \`error\`, jamais sur \`message\`.

## Enveloppe d'erreur

\`\`\`json
{
  "error": "machine_readable_code",
  "message": "Human readable description",
  "details": { "optional": "context" },
  "request_id": "..."
}
\`\`\`

- \`error\` (toujours) : code stable sur lequel brancher votre logique.
- \`message\` (généralement) : description lisible ; la formulation peut changer entre les versions.
- \`details\` (parfois) : contexte structuré, par exemple \`{ "path", "method" }\` sur \`404 not_found\`.
- \`request_id\` (toujours) : identifiant de corrélation ; incluez-le dans vos demandes de support. Les réponses \`5xx\` portent aussi un \`trace_id\`.
- \`retry_after\` (sur \`429\`) : secondes à attendre, reflétées dans l'en-tête \`Retry-After\`.

Les chemins inconnus renvoient \`404 not_found\` ; les exceptions non gérées renvoient \`500 internal_error\` sans divulguer d'informations internes.

## Codes de statut HTTP

| Statut | Signification |
|--------|---------------|
| 200 | Succès (prepare et lectures) |
| 201 | Succès (submit) |
| 400 | Paramètres invalides, requête malformée ou corps JSON invalide |
| 401 | API key ou session wallet manquante, invalide, inactive ou expirée |
| 403 | Rôle, scope ou liaison de wallet non autorisés |
| 404 | Ressource ou route introuvable |
| 409 | Conflit (existe déjà / déjà révoqué / état obsolète) |
| 410 | Disparu (coffre révoqué, DID désactivé) |
| 413 | Corps de plus de 512 Ko, ou champ trop volumineux |
| 429 | Rate limit dépassé |
| 500 | Erreur interne (porte un \`trace_id\`) |
| 501 | Non pris en charge sur ce réseau (enregistrement de DID sponsorisé sur mainnet) |
| 502 | Upstream indisponible (routes relayées vers le backend ACTA) |
| 503 | Dépendance indisponible (par exemple rate limiter, contrat non initialisé) |

## Authentification et autorisation

| Code | Statut | Signification et quoi essayer |
|------|--------|-------------------------------|
| \`unauthorized\` | 401 | Pas d'en-tête de clé, clé inconnue, inactive ou expirée, ou session wallet invalide ou expirée. La clé est résolue sur le réseau de l'hôte appelé : une clé testnet envoyée à \`production-api\` (ou l'inverse) renvoie aussi \`unauthorized\`. **Essayez :** créez une clé sur le bon réseau (voir [API Keys](doc:api-keys)) et envoyez-la sur chaque requête \`/contracts/*\`. |
| \`forbidden\` | 403 | Le rôle n'est pas autorisé (les écritures de l'issuer-registry exigent une clé admin), ou une liaison de wallet a échoué : \`owner\` / \`fromOwner\` sur \`list-vc-ids\`, \`get-vc\` et \`push\` ; \`issuer\` (et \`sourcePublicKey\`) sur \`issue\` et \`batch-issue\` ; \`sponsor\` (et \`sourcePublicKey\`) sur les routes sponsorisées. Les clés admin sont exemptées des liaisons. **Essayez :** utilisez la clé créée pour ce wallet. |
| \`insufficient_scope\` | 403 | La clé porte des scopes et aucun n'autorise cette route (voir [API Keys](doc:api-keys)). **Essayez :** créez une clé avec le scope nécessaire, ou une clé sans scopes. |

## Erreurs de validation

Renvoyées en \`400\` avec un code propre au champ :

| Code | Signification |
|------|---------------|
| \`owner_required\` / \`owner_invalid\` | Propriétaire de coffre manquant ou malformé (\`G...\`) |
| \`issuer_required\` / \`issuer_invalid\` | Adresse d'émetteur manquante ou malformée |
| \`vcId_required\` | Identifiant de credential manquant (max 64 caractères) |
| \`vcData_required\` | Charge utile de credential manquante (max 10 000 caractères) |
| \`userSalt_invalid\` | Le sel doit être 32 octets en hexadécimal (64 caractères hex) |
| \`vaultContract_invalid\` | Doit être un identifiant de contrat \`C...\` valide |
| \`limit_too_large\` | \`limit\` de pagination au-dessus de 200 |
| \`batch_empty\` / \`batch_too_large\` | Le lot doit contenir de 1 à 5 credentials |
| \`vcs[i].vcId_too_long\` / \`vcs[i].vcData_too_long\` | Une entrée du lot dépasse les plafonds de champ |
| \`payload_too_large\` | Corps de requête au-dessus de la limite (413) |

## Erreurs de DID émetteur

La famille complète (\`issuerDid_required\`, \`issuerDid_invalid\`, \`issuerDid_unresolvable\`, \`issuerDid_controller_mismatch\`, \`issuerDid_network_mismatch\`, \`issuerDid_deactivated\`, \`issuerDid_registry_unavailable\`) est documentée avec des remèdes dans **[Erreurs de contrat](doc:contract-errors)**, et le contexte did:stellar se trouve dans la **[section DID](doc:did-overview)**.

## Erreurs du corps de requête

| Code | Statut | Signification |
|------|--------|---------------|
| \`invalid_json\` | 400 | Le corps n'est pas un JSON valide |
| \`payload_too_large\` | 413 | Le corps dépasse la limite de 512 Ko |
| \`bad_request\` | 400 | Autres requêtes malformées, y compris un en-tête \`Idempotency-Key\` de plus de 200 caractères |

## Erreurs d'enregistrement de DID sponsorisé

Renvoyées par \`POST /contracts/did/register-sponsored\` (voir [Coffre sponsorisé](doc:api-sponsored-vault)) :

| Code | Statut | Signification |
|------|--------|---------------|
| \`register_sponsored_unsupported\` | 501 | Le \`did-stellar-registry\` du réseau n'a pas de \`register_sponsored\` (mainnet aujourd'hui). Vérifiez d'abord \`GET /config\` → \`didRegisterSponsoredSupported\` |
| \`sponsor_is_controller\` | 409 | \`sponsor\` est égal à \`record.controller\` ; utilisez l'auto-enregistrement normal |
| \`sponsor_required\` / \`did_required\` / \`record_required\` / \`controller_required\` | 400 | Champ du corps manquant |
| \`did_network_mismatch\` | 400 | Le \`did\` désigne un autre réseau que l'hôte |
| \`did_already_exists\`, \`invalid_auth_key_count\`, \`duplicate_key\`, \`service_endpoint_invalid\`, ... | 400-413 | Erreurs on-chain du registry, mappées par numéro. La liste complète est dans [Erreurs de contrat](doc:contract-errors) |

## Erreurs de l'issuer registry

Renvoyées par les routes \`/contracts/issuer-registry/*\` (voir [Issuer Registry](doc:api-contract-info)) :

| Code | Statut | Signification |
|------|--------|---------------|
| \`contractId_invalid\` | 400 | Aucun contrat \`vc-issuer-registry\` n'est configuré sur cette instance (c'est le cas sur les deux réseaux publics aujourd'hui) |
| \`issuer_not_found\` | 404 | L'émetteur n'a jamais été enregistré ou a été supprimé |
| \`issuer_already_exists\` | 409 | L'émetteur est déjà enregistré |
| \`issuer_registry_not_initialized\` | 503 | Le contrat registry n'a pas encore d'admin |
| \`invalid_issuer_metadata\` | 400 | \`name\`, \`did\` ou \`url\` est malformé ou trop long |

## Rate limiting

Les requêtes sont limitées par API key sur une fenêtre glissante de 60 secondes, avec des compartiments de lecture et d'écriture séparés selon le rôle (voir l'**[Aperçu de l'API](doc:api-overview)** pour le tableau).

| Code | Statut | Notes |
|------|--------|-------|
| \`rate_limit_exceeded\` | 429 | Compartiment de lecture épuisé ; attendez \`Retry-After\` secondes |
| \`write_rate_limit_exceeded\` | 429 | Compartiment d'écriture épuisé |
| \`rate_limit_unavailable\` | 503 | Le backend du rate limiter est hors service ; réessayez plus tard |

Surveillez les en-têtes \`X-RateLimit-*\` et \`X-WriteRateLimit-*\` pour cadencer vos clients de manière proactive.

## Erreurs Prepare/Submit

| Code | Statut | Signification et quoi essayer |
|------|--------|-------------------------------|
| \`signed_xdr_invalid\` | 400 | Le \`signedXdr\` soumis ne peut pas être analysé. **Essayez :** signez exactement le \`xdr\` renvoyé par prepare, avec la passphrase réseau renvoyée. |
| \`simulation_error\` | 400 | La simulation Soroban a échoué pendant la préparation ; le message inclut la raison on-chain (souvent une erreur de contrat, voir ci-dessous). |
| \`tx_submit_error\` | 500 | La soumission au réseau a échoué. **Essayez :** réessayez avec la même \`Idempotency-Key\`. |

## Erreurs de contrat via HTTP

Lorsqu'un contrat Soroban rejette l'opération, l'API mappe \`Error(Contract, #N)\` vers un code stable et un statut HTTP approprié :

| Code | Statut | Cause on-chain |
|------|--------|----------------|
| \`vault_already_exists\` | 409 | Coffre déjà déployé pour ce propriétaire + sel |
| \`vault_revoked\` | 410 | Le coffre a été révoqué ; écritures bloquées |
| \`vault_not_initialized\` | 404 | Pas encore de coffre pour ce propriétaire |
| \`vc_not_found\` | 404 | Aucun credential avec ce \`vcId\` |
| \`vc_already_exists\` | 409 | \`vcId\` déjà utilisé dans ce coffre |
| \`vc_already_revoked\` | 409 | Le credential est déjà révoqué |
| \`issuer_not_authorized\` | 403 | L'émetteur est bloqué (denied) pour ce coffre |
| \`invalid_vault_contract\` | 400 | \`vaultContract\` ne correspond pas au coffre appelé |
| \`vault_full\` | 409 | Le coffre a atteint son maximum de credentials actifs |
| \`input_too_long\` | 413 | Un champ dépasse son plafond on-chain |
| \`batch_too_large\` / \`batch_empty\` | 400 | Taille de lot hors de la plage 1 à 5 |
| \`issuer_list_too_long\` | 400 | La liste des émetteurs bloqués est pleine (1 000) |
| \`fee_out_of_bounds\` | 400 | Le total des frais du lot a débordé |
| \`contract_not_initialized\` | 503 | État du contrat manquant ; vérifiez le réseau |
| \`no_pending_admin\` | 404 | Acceptation d'admin sans nomination en attente |
| \`issuer_already_authorized\` | 409 | Code hérité, conservé pour les anciens coffres |
| \`not_authorized_sponsor\` | 403 | Code hérité de la liste blanche de sponsors, conservé pour les anciens coffres |
| \`parent_vc_invalid\` | 400 | Code hérité de l'émission liée, conservé pour les anciens coffres |
| \`limit_too_large\` | 400 | \`limit\` de pagination supérieur à 200 |
| \`invalid_fee_amount\` | 400 | Une valeur de frais est négative ou hors limites |

Pour la sémantique on-chain sous-jacente (et les échecs de frais USDC/XLM comme les trustlines manquantes), voir **[Erreurs de contrat](doc:contract-errors)**.

## Nouvelles tentatives idempotentes

Les routes d'écriture de contrat acceptent un en-tête \`Idempotency-Key\` (jusqu'à 200 caractères ; au-delà, \`400 bad_request\`). La première réponse pour une clé est mise en cache pendant 24 heures ; les nouvelles tentatives la rejouent avec l'en-tête \`Idempotency-Replayed: true\`. Les réponses \`5xx\` ne sont jamais mises en cache : une nouvelle tentative après \`tx_submit_error\` est réexécutée. Utilisez-le pour sécuriser les nouvelles tentatives de submit après des timeouts. Si l'instance de l'API n'a pas de Redis, l'en-tête est ignoré.
    `,
};
