export async function autoHealIdentityUseCase(input = {}, repo) {
  const { clerkUserId, existingUser } = input;

  console.log(`[autoHeal] Iniciando auto-curación:`, {
    clerkUserId: clerkUserId?.substring(0, 20),
    userId: existingUser?.id,
    currentClerkId: existingUser?.clerk_user_id?.substring(0, 20)
  });

  if (!existingUser?.id || !clerkUserId) {
    console.warn(`[autoHeal] ⚠️ Input inválido`);
    return {
      healed: false,
      reason: 'INVALID_INPUT'
    };
  }

  const shouldHeal = !existingUser.clerk_user_id || existingUser.clerk_user_id !== clerkUserId;
  if (!shouldHeal) {
    console.log(`[autoHeal] ℹ️ No se requiere acción`);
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
    const replacedId = `${clerkUserId}_replaced_${timestamp}`;
    
    console.log(`[autoHeal] 🔄 Liberando clerk_user_id ocupado:`, {
      currentOwnerId: currentOwner.id,
      oldClerkId: clerkUserId,
      newClerkId: replacedId.substring(0, 40) + '...'
    });
    
    await repo.updateUser(currentOwner.id, {
      clerk_user_id: replacedId
    });
    
    console.log(`[autoHeal] ✅ clerk_user_id liberado del usuario ${currentOwner.id}`);
  }

  // Ahora sí asignar el clerk_user_id al usuario correcto
  console.log(`[autoHeal] 🔄 Asignando clerk_user_id al usuario correcto:`, {
    userId: existingUser.id,
    newClerkId: clerkUserId.substring(0, 20)
  });
  
  await repo.updateUser(existingUser.id, {
    clerk_user_id: clerkUserId
  });

  console.log(`[autoHeal] ✅ Auto-curación completada exitosamente`);

  return {
    healed: true,
    reason: !existingUser.clerk_user_id ? 'MISSING_CLERK_ID' : 'MISMATCH_CLERK_ID',
    userId: existingUser.id,
    previousOwnerId: currentOwner?.id || null
  };
}
