const NETWORK_ERROR = 'Impossible de joindre le serveur. Vérifiez que l’API Spring Boot est démarrée.';

interface HttpErrorLike {
  status: number;
  error: unknown;
}

function isHttpErrorLike(value: unknown): value is HttpErrorLike {
  return typeof value === 'object' && value !== null &&
    'status' in value && typeof value.status === 'number' && 'error' in value;
}

/**
 * Extrait un message lisible d'une erreur HTTP renvoyée par Spring Boot.
 *
 * Formats pris en charge :
 *  - `{ "message": "..." }`            (corps d'erreur par défaut / personnalisé)
 *  - `{ "error": "..." }`
 *  - `{ "detail": "..." }`             (RFC 7807 / ProblemDetail)
 *  - `{ "errors": [{ "defaultMessage": "..." }] }` (validation Bean Validation)
 *  - une simple chaîne de caractères
 */
export function getApiErrorMessage(error: unknown, fallback = 'La requête à l’API a échoué.'): string {
  if (!isHttpErrorLike(error)) {
    return 'Une erreur inattendue est survenue.';
  }
  if (error.status === 0) {
    return NETWORK_ERROR;
  }

  const body: unknown = error.error;
  if (typeof body === 'string' && body.trim() && !body.trim().startsWith('<')) {
    return body;
  }
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;
    const validation = Array.isArray(record['errors'])
      ? (record['errors'] as Array<Record<string, unknown>>)
        .map((item) => item['defaultMessage'] ?? item['message'])
        .filter((message): message is string => typeof message === 'string')
      : [];
    if (validation.length) {
      return validation.join(' ');
    }
    for (const key of ['message', 'detail', 'error']) {
      const value = record[key];
      if (typeof value === 'string' && value.trim()) {
        return value;
      }
    }
  }

  if (error.status === 403) {
    return 'Vous n’avez pas l’autorisation d’effectuer cette action.';
  }
  return fallback;
}
