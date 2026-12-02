/**
 * Configuration de développement.
 *
 * `/api` passe par le proxy du serveur Angular (proxy.conf.json) vers
 * Spring Boot sur http://localhost:8080 : aucun problème de CORS en local.
 */
export const environment = {
  production: false,
  apiUrl: '/api',
};
