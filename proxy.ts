/**
 * =========================================
 * PROXY DE CLERK PARA NEXT.JS 16+
 * =========================================
 *
 * Este archivo reemplaza middleware.js en Next.js 16
 * Es REQUERIDO para que getAuth() funcione en las APIs
 *
 * Características:
 * - Redirige a /login?redirect_url=[ruta] si no está logueado
 * - Evita modal genérico de Clerk
 * - Preserva URL original para redirección post-login
 *
 * @see https://clerk.com/docs/references/nextjs/clerk-middleware
 */

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Definir rutas públicas (no requieren autenticación)
const isPublicRoute = createRouteMatcher([
  "/",
  "/login(.*)",
  "/registro(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/plazoleta/(.*)",
  "/tienda/(.*)",
  "/store/(.*)",
  "/producto/(.*)",
  "/filtros(.*)",
  "/organizacion/(.*)",
  "/api/plazoletas(.*)",
  "/api/contactos-empresa(.*)",
  "/api/redes-sociales(.*)",
  "/api/products(.*)",
  "/api/tiendas(.*)",
  "/api/cardsproductos(.*)",
  "/api/imagenes(.*)",
  "/api/organizaciones(.*)",
  "/api/categorias(.*)",
  "/api/etiquetas(.*)",
  "/api/horarios(.*)",
  "/api/usuarios/sync(.*)",     // Sync es público (para registrar usuarios)
  "/api/usuarios/is-admin(.*)", // is-admin manejará autenticación manualmente
  "/api/intro-images(.*)",
  "/api/auth/logout(.*)",
]);

// Rutas que requieren autenticación
const isPrivateRoute = createRouteMatcher([
  "/crear-tienda(.*)",
  "/crear-producto(.*)",        // Agregada ruta de crear producto
  "/dashboard(.*)",
  "/organizaciones(.*)",
  "/admin(.*)",
]);

const PUBLIC_API_ALLOWLIST = [
  '/api/plazoletas',
  '/api/contactos-empresa',
  '/api/redes-sociales',
  '/api/products',
  '/api/tiendas',
  '/api/cardsproductos',
  '/api/imagenes',
  '/api/organizaciones',
  '/api/categorias',
  '/api/etiquetas',
  '/api/horarios',
  '/api/intro-images',
  '/api/auth/logout'
];

const SENSITIVE_API_PREFIXES = [
  '/api/debug',
  '/api/debug-tiendas',
  '/api/upload',
  '/api/usuarios/me',
  '/api/usuarios/has-role',
  '/api/admin'
];

function isApiPath(pathname: string) {
  return pathname.startsWith('/api/');
}

function isAllowedPublicApi(pathname: string) {
  return PUBLIC_API_ALLOWLIST.some((prefix) => pathname.startsWith(prefix));
}

function isSensitiveApi(pathname: string) {
  return SENSITIVE_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isDebugApi(pathname: string) {
  return pathname.startsWith('/api/debug') || pathname === '/api/debug-tiendas';
}

// Exportar el middleware de Clerk
export default clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;
  const authData = await auth();
  const userId = authData?.userId;

  if (isDebugApi(pathname)) {
    const debugEnabled = process.env.ENABLE_DEBUG_ENDPOINTS === 'true';
    const isProduction = process.env.NODE_ENV === 'production';

    if (isProduction || !debugEnabled || !userId) {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
  }

  if (isApiPath(pathname) && isSensitiveApi(pathname) && !isAllowedPublicApi(pathname) && !userId) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }
  
  // ✅ RUTA PÚBLICA: Permitir acceso sin autenticación
  if (isPublicRoute(request)) {
    return NextResponse.next();
  }

  // 🔒 RUTA PRIVADA: Requiere autenticación
  if (isPrivateRoute(request)) {
    if (!userId) {
      // Usuario NO autenticado intenta acceder a ruta privada
      // Redirigir a /login preservando la URL original
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect_url", pathname);
      return NextResponse.redirect(loginUrl);
    }
    // Usuario autenticado, permitir acceso
    return NextResponse.next();
  }

  // Para otras rutas, permitir acceso (por defecto público)
  return NextResponse.next();
});

export const config = {
  matcher: [
    // Aplicar a todas las rutas excepto las estáticas
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|avif|mp4|webm|ogg|m4v)).*)",
    // Siempre aplicar a rutas API
    "/(api|trpc)(.*)",
  ],
};
