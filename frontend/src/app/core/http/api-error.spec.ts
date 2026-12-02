import { HttpErrorResponse } from '@angular/common/http';

import { getApiErrorMessage } from './api-error';

const httpError = (status: number, error: unknown) => new HttpErrorResponse({ status, error });

describe('getApiErrorMessage', () => {
  it('signale une API injoignable', () => {
    expect(getApiErrorMessage(httpError(0, null))).toContain('Impossible de joindre le serveur');
  });

  it('lit les corps Spring `message`, `detail` et `error`', () => {
    expect(getApiErrorMessage(httpError(400, { message: 'Nom déjà utilisé' }))).toBe('Nom déjà utilisé');
    expect(getApiErrorMessage(httpError(409, { detail: 'Conflit d’horaire' }))).toBe('Conflit d’horaire');
    expect(getApiErrorMessage(httpError(400, { error: 'Requête invalide' }))).toBe('Requête invalide');
  });

  it('concatène les erreurs de validation Bean Validation', () => {
    const body = { errors: [{ defaultMessage: 'Le nom est requis.' }, { defaultMessage: 'Capacité trop faible.' }] };
    expect(getApiErrorMessage(httpError(400, body))).toBe('Le nom est requis. Capacité trop faible.');
  });

  it('retourne le message de secours sinon', () => {
    expect(getApiErrorMessage(httpError(500, '<html>erreur</html>'), 'Échec')).toBe('Échec');
    expect(getApiErrorMessage(new Error('boom'))).toBe('Une erreur inattendue est survenue.');
  });
});
