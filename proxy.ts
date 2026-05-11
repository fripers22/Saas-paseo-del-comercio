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
  '/api/auth/logout',
  '/api/usuarios/is-admin',
  '/api/payments/epayco/webhook',
  '/api/payments/epayco/_bridge/webhook.bridge',
  '/api/payments/epayco/health',
  '/api/payments/epayco/_bridge/health.bridge'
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

  // Debug APIs: protegidas por flag + auth
  if (isDebugApi(pathname)) {
    const debugEnabled = process.env.ENABLE_DEBUG_ENDPOINTS === 'true';
    const isProduction = process.env.NODE_ENV === 'production';

    if (isProduction || !debugEnabled || !userId) {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
  }

  // Endurecer politica API:
  // - Produccion: deny-by-default para APIs no publicas
  // - No produccion: mantener exigencia minima en APIs sensibles
  if (isApiPath(pathname) && !isAllowedPublicApi(pathname) && !userId) {
    const isProduction = process.env.NODE_ENV === 'production';

    if (isProduction || isSensitiveApi(pathname)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
  }
  
  // ✅ Rutas públicas: permitir sin autenticación
  if (isPublicRoute(request)) {
    return NextResponse.next();
  }

  // 🔒 Rutas privadas: requieren autenticación
  if (isPrivateRoute(request)) {
    if (!userId) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect_url", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // ✅ Por defecto: permitir acceso solo en rutas no sensibles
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
