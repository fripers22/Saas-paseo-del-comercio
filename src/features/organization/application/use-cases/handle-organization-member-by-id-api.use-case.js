import { deleteOrganizationMemberApiUseCase } from './delete-organization-member-api.use-case.js';
import { getOrganizationMemberApiUseCase } from './get-organization-member-api.use-case.js';
import { updateOrganizationMemberApiUseCase } from './update-organization-member-api.use-case.js';

export async function handleOrganizationMemberByIdApiUseCase(method, query = {}, body = {}) {
  const getResult = await getOrganizationMemberApiUseCase(method, query);
  if (getResult) return getResult;

  const updateResult = await updateOrganizationMemberApiUseCase(method, query, body);
  if (updateResult) return updateResult;

  const deleteResult = await deleteOrganizationMemberApiUseCase(method, query);
  if (deleteResult) return deleteResult;

  return {
    status: 405,
    body: {
      success: false,
      error: 'Metodo no permitido',
      message: 'Solo se permiten GET, PUT y DELETE'
    }
  };
}
