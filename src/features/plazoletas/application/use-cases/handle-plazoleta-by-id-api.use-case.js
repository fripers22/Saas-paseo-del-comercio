import { updatePlazoletaApiUseCase } from './update-plazoleta-api.use-case.js';
import { deletePlazoletaApiUseCase } from './delete-plazoleta-api.use-case.js';

function fail(status, error, message) {
  return { status, body: { success: false, error, message } };
}

export async function handlePlazoletaByIdApiUseCase(method, query = {}, body = {}) {
  if (method === 'PUT') {
    return updatePlazoletaApiUseCase(method, query, body);
  }

  if (method === 'DELETE') {
    return deletePlazoletaApiUseCase(method, query);
  }

  return fail(405, 'METHOD_NOT_ALLOWED', 'Metodo no permitido');
}
