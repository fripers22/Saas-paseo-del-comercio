/**
 * Organization Constants
 * 
 * Constantes compartidas para el módulo de organizaciones.
 * Re-exportadas desde la capa de datos compartida para evitar
 * importar directamente desde src/shared/data/.
 * 
 * @module src/features/organization/domain/constants
 */

import {
  MEMBER_ROLES,
  MEMBER_STATUS,
  organizationLimits
} from '../../../shared/data/GestionOrganizacion/index.js';

// Re-exportar constantes de roles
export const ROLES = MEMBER_ROLES;

// Re-exportar constantes de estado de miembros
export const STATUS = MEMBER_STATUS;

// Re-exportar límites de organización
export const MAX_MEMBERS = organizationLimits.maxMembers;
export const ORGANIZATION_LIMITS = organizationLimits;

// Constantes de roles individuales (para fácil acceso)
export const ROLE_ADMIN = MEMBER_ROLES.ADMIN;
export const ROLE_EMPRENDEDOR = MEMBER_ROLES.EMPRENDEDOR;
export const ROLE_COLABORADOR = MEMBER_ROLES.COLABORADOR;

export default {
  ROLES,
  STATUS,
  MAX_MEMBERS,
  ORGANIZATION_LIMITS,
  ROLE_ADMIN,
  ROLE_EMPRENDEDOR,
  ROLE_COLABORADOR
};
