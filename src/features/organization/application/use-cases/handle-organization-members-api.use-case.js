import { inviteOrganizationMemberApiUseCase } from './invite-organization-member-api.use-case.js';
import { listOrganizationMembersApiUseCase } from './list-organization-members-api.use-case.js';

export async function handleOrganizationMembersApiUseCase(method, query = {}, body = {}, clerkUserId = null) {
  const listResult = await listOrganizationMembersApiUseCase(method, query, clerkUserId);
  if (listResult) return listResult;

  const inviteResult = await inviteOrganizationMemberApiUseCase(method, query, body, clerkUserId);
  if (inviteResult) return inviteResult;

  return {
    status: 405,
    body: {
      success: false,
      error: 'Metodo no permitido',
      message: 'Solo se permiten GET y POST'
    }
  };
}
