import {
  getOrganizationHostId,
  getOrganizationMembers,
  searchUsersByTerm
} from '../../infrastructure/repositories/user-search.repository.js';

const MAX_RESULTS = 10;

export async function searchUsersUseCase({ query, organizationId }) {
  const term = `%${query.trim()}%`;

  let users;
  try {
    users = await searchUsersByTerm(term);
  } catch {
    throw new Error('USER_SEARCH_FAILED');
  }

  let filteredUsers = users;

  if (organizationId) {
    let hostId;
    try {
      hostId = await getOrganizationHostId(organizationId);
    } catch {
      return filteredUsers.slice(0, MAX_RESULTS);
    }

    let members;
    try {
      members = await getOrganizationMembers(organizationId);
    } catch {
      return filteredUsers.slice(0, MAX_RESULTS);
    }

    const memberIds = new Set(members.map((member) => member.usuario_id));
    const rejectedIds = new Set(
      members
        .filter((member) => member.estado === 'Rechazado')
        .map((member) => member.usuario_id)
    );

    filteredUsers = filteredUsers
      .filter((user) => {
        if (rejectedIds.has(user.id)) {
          return true;
        }

        const isHost = Boolean(hostId) && user.id === hostId;
        const isMember = memberIds.has(user.id);
        return !isHost && !isMember;
      })
      .map((user) => ({
        ...user,
        wasRejected: rejectedIds.has(user.id)
      }));
  }

  return filteredUsers.slice(0, MAX_RESULTS);
}
