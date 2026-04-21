import { userSyncRepository } from "../../infrastructure/repositories/user-sync.repository.js";
import { autoHealIdentityUseCase } from "./auto-heal-identity.use-case.js";

function normalizeEmail(email) {
  if (typeof email !== "string") return "";
  return email.trim().toLowerCase();
}

function isEmailUniqueViolation(error) {
  const message = String(error?.message || "").toLowerCase();
  const details = String(error?.details || "").toLowerCase();
  return (
    message.includes("usuario_email_key") ||
    details.includes("usuario_email_key")
  );
}

async function syncExistingEmailOwner(
  repo,
  existingByEmail,
  clerkUserId,
  userData,
  now,
) {
  const hasMissingClerkId = !existingByEmail.clerk_user_id;
  const hasMismatch = Boolean(
    existingByEmail.clerk_user_id &&
    existingByEmail.clerk_user_id !== clerkUserId,
  );

  if (hasMissingClerkId || hasMismatch) {
    await autoHealIdentityUseCase(
      {
        clerkUserId,
        existingUser: existingByEmail,
      },
      repo,
    );
  }

  const updatedUser = await repo.updateUser(existingByEmail.id, {
    ultimo_login: now,
    nombre_completo:
      userData.nombre_completo || existingByEmail.nombre_completo,
    telefono: userData.telefono || existingByEmail.telefono,
  });

  const rol = await resolveRole(updatedUser.roles_id, repo);

  return {
    statusCode: 200,
    body: {
      success: true,
      authenticated: true,
      message: "Usuario actualizado correctamente (por email)",
      isNewUser: false,
      usuario: attachRole(updatedUser, rol),
    },
  };
}

function attachRole(usuario, rol) {
  return {
    ...usuario,
    rol: rol?.rol || "cliente",
    rol_info: rol || null,
  };
}

async function resolveRole(rolesId, repo) {
  if (!rolesId) return null;
  return repo.getRoleById(rolesId);
}

export async function getCurrentSyncedUserUseCase(
  clerkUserId,
  clerkEmail = null,
  repo = userSyncRepository,
) {
  // 1️⃣ Intentar buscar por clerk_user_id (más confiable)
  let usuario = await repo.getUserByClerkId(clerkUserId);

  if (usuario) {
    const rol = await resolveRole(usuario.roles_id, repo);
    return {
      statusCode: 200,
      body: {
        success: true,
        authenticated: true,
        usuario: attachRole(usuario, rol),
      },
    };
  }

  // 2️⃣ Si no existe por clerk_user_id, intentar por email (fallback)
  // Esto resuelve el caso donde el usuario se registró con email y luego se autentica con Clerk
  if (clerkEmail) {
    console.log(
      `[getCurrentSyncedUserUseCase] No encontrado por clerk_id. Buscando por email: ${clerkEmail}`,
    );

    try {
      usuario = await repo.getUserByEmail(clerkEmail);

      if (usuario) {
        // ENCONTRADO por email → Auto-heal: actualizar con clerk_user_id
        console.log(
          `[getCurrentSyncedUserUseCase] Usuario encontrado por email (ID: ${usuario.id}). Actualizando clerk_user_id...`,
        );

        await autoHealIdentityUseCase(
          {
            clerkUserId,
            existingUser: usuario,
          },
          repo,
        );

        const usuarioActualizado = await repo.getUserByClerkId(clerkUserId);
        const rol = await resolveRole(usuarioActualizado.roles_id, repo);

        return {
          statusCode: 200,
          body: {
            success: true,
            authenticated: true,
            message: "Usuario sincronizado por email (auto-heal)",
            usuario: attachRole(usuarioActualizado, rol),
          },
        };
      }
    } catch (emailSearchError) {
      console.warn(
        `[getCurrentSyncedUserUseCase] Error buscando por email:`,
        emailSearchError.message,
      );
      // Continuar al siguiente paso
    }
  }

  // 3️⃣ Usuario no existe en BD → Crear nuevo
  // Esto solo ocurre si es realmente un usuario nuevo
  console.log(
    `[getCurrentSyncedUserUseCase] Usuario no encontrado. Creando nuevo usuario...`,
  );

  try {
    const rolCliente = await repo.getRoleByType("cliente");

    if (!rolCliente) {
      return {
        statusCode: 500,
        body: {
          error: "Error de configuración",
          message: 'El rol "cliente" no existe en la base de datos',
        },
      };
    }

    const newUser = await repo.createUser({
      clerk_user_id: clerkUserId,
      nombre_completo: "Usuario de Clerk",
      email: clerkEmail || "",
      telefono: "",
      roles_id: rolCliente.id,
      fecha_registro: new Date().toISOString(),
      ultimo_login: new Date().toISOString(),
      perfil_publico: true,
      estado_usuario: "activo",
    });

    console.log(
      `[getCurrentSyncedUserUseCase] ✅ Usuario creado: ${newUser.id}`,
    );

    return {
      statusCode: 201,
      body: {
        success: true,
        authenticated: true,
        isNewUser: true,
        message: "Usuario creado",
        usuario: {
          ...newUser,
          rol: "cliente",
          rol_info: rolCliente,
        },
      },
    };
  } catch (createError) {
    console.error(
      `[getCurrentSyncedUserUseCase] Error al crear usuario:`,
      createError.message,
    );

    return {
      statusCode: 500,
      body: {
        error: "Error al sincronizar usuario",
        message: "No se pudo crear ni sincronizar el usuario",
      },
    };
  }
}

export async function syncUserWithClerkUseCase(
  clerkUserId,
  userData = {},
  repo = userSyncRepository,
) {
  const now = new Date().toISOString();
  const normalizedEmail = normalizeEmail(userData.email);
  const payload = {
    ...userData,
    email: normalizedEmail,
  };

  const existingUser = await repo.getUserByClerkId(clerkUserId);
  const existingByEmail = normalizedEmail
    ? await repo.getUserByEmail(normalizedEmail)
    : null;

  if (
    existingByEmail &&
    existingUser &&
    existingByEmail.id !== existingUser.id
  ) {
    return syncExistingEmailOwner(
      repo,
      existingByEmail,
      clerkUserId,
      payload,
      now,
    );
  }

  if (existingUser) {
    const emailOwnedByAnotherUser =
      existingByEmail && existingByEmail.id !== existingUser.id;

    const updatedUser = await repo.updateUser(existingUser.id, {
      ultimo_login: now,
      nombre_completo: payload.nombre_completo || existingUser.nombre_completo,
      email: emailOwnedByAnotherUser
        ? existingUser.email
        : payload.email || existingUser.email,
      telefono: payload.telefono || existingUser.telefono,
    });

    const rol = await resolveRole(updatedUser.roles_id, repo);

    return {
      statusCode: 200,
      body: {
        success: true,
        authenticated: true,
        message: "Usuario actualizado correctamente",
        isNewUser: false,
        usuario: attachRole(updatedUser, rol),
      },
    };
  }

  if (existingByEmail) {
    return syncExistingEmailOwner(
      repo,
      existingByEmail,
      clerkUserId,
      payload,
      now,
    );
  }

  const rolCliente = await repo.getRoleByType("cliente");

  if (!rolCliente) {
    return {
      statusCode: 500,
      body: {
        error: "Error de configuración",
        message: 'El rol "cliente" no existe en la base de datos',
      },
    };
  }

  let newUser;

  try {
    newUser = await repo.createUser({
      clerk_user_id: clerkUserId,
      nombre_completo: payload.nombre_completo || payload.fullName || "",
      email: payload.email || "",
      telefono: payload.telefono || "",
      roles_id: rolCliente.id,
      fecha_registro: now,
      ultimo_login: now,
      perfil_publico: true,
      estado_usuario: "activo",
    });
  } catch (createError) {
    if (!isEmailUniqueViolation(createError) || !normalizedEmail) {
      throw createError;
    }

    const emailOwner = await repo.getUserByEmail(normalizedEmail);
    if (!emailOwner) {
      throw createError;
    }

    return syncExistingEmailOwner(repo, emailOwner, clerkUserId, payload, now);
  }

  return {
    statusCode: 201,
    body: {
      success: true,
      authenticated: true,
      message: "Usuario creado correctamente",
      isNewUser: true,
      usuario: {
        ...newUser,
        rol: "cliente",
        rol_info: rolCliente,
      },
    },
  };
}
