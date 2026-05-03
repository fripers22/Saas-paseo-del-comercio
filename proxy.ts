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

// Exportar el middleware de Clerk
export default clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;
  
  // ✅ RUTA PÚBLICA: Permitir acceso sin autenticación
  if (isPublicRoute(request)) {
    return NextResponse.next();
  }

  // ⚠️ IMPORTANTE: auth() debe ser await en Next.js 16
  const authData = await auth();
  const userId = authData?.userId;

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
