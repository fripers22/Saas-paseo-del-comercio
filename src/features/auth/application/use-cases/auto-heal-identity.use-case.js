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

  // Verificar si el clerkUserId objetivo ya está ocupado por otro usuario
  const currentOwner = await repo.getUserByClerkId(clerkUserId);
  
  if (currentOwner && currentOwner.id !== existingUser.id) {
    // Liberar el clerk_user_id del ocupante actual para evitar conflicto de unique constraint
    // Marcamos con un sufijo temporal único para mantener trazabilidad
    const timestamp = Date.now();
    await repo.updateUser(currentOwner.id, {
      clerk_user_id: `${clerkUserId}_replaced_${timestamp}`
    });
    
    console.log(`[autoHeal] Liberado clerk_user_id ${clerkUserId} del usuario ${currentOwner.id}, reasignando a ${existingUser.id}`);
  }

  // Ahora sí asignar el clerk_user_id al usuario correcto
  await repo.updateUser(existingUser.id, {
    clerk_user_id: clerkUserId
  });

  return {
    healed: true,
    reason: !existingUser.clerk_user_id ? 'MISSING_CLERK_ID' : 'MISMATCH_CLERK_ID',
    userId: existingUser.id,
    previousOwnerId: currentOwner?.id || null
  };
}
