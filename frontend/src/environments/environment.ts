/**
 * Configuration de production.
 *
 * `apiUrl` est relatif : Nginx (voir nginx.conf) redirige `/api/` vers le
 * conteneur Spring Boot. Pour viser directement un autre hôte, utilisez une
 * URL absolue (ex. https://api.mon-domaine.com/api) et activez le CORS côté Spring.
 */
export const environment = {
  production: true,
  apiUrl: '/api',
};
