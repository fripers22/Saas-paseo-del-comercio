export async function autoHealIdentityUseCase(input = {}, repo) {
  const { clerkUserId, existingUser } = input;

  if (!existingUser?.id || !clerkUserId) {
    return {
      healed: false,
      reason: 'INVALID_INPUT'
    };
  }

  const shouldHeal = !existingUser.clerk_user_id || existingUser.clerk_user_id !== clerkUserId;
  if (!shouldHeal) {
    return {
      healed: false,
      reason: 'NO_ACTION_NEEDED'
    };
  }

  await repo.updateUser(existingUser.id, {
    clerk_user_id: clerkUserId
  });

  return {
    healed: true,
    reason: !existingUser.clerk_user_id ? 'MISSING_CLERK_ID' : 'MISMATCH_CLERK_ID',
    userId: existingUser.id
  };
}
