/**
 * =========================================
 * PROXY DE CLERK PARA NEXT.JS 16+
 * =========================================
 *
 * Este archivo reemplaza middleware.js en Next.js 16
 * Es REQUERIDO para que getAuth() funcione en las APIs
 *
 * @see https://clerk.com/docs/references/nextjs/clerk-middleware
 */

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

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
  "/organizacion(.*)", // ← Productos compartibles (URLs públicas) // ← Productos compartibles (URLs públicas)
  "/api/plazoletas(.*)",
  "/api/contactos-empresa(.*)",
  "/api/redes-sociales(.*)",
  "/api/products(.*)",
  "/api/tiendas(.*)",
  "/api/cardsproductos(.*)",
  "/api/imagenes(.*)",
  "/api/organizaciones(.*)",
  "/api/auth/logout(.*)", // ← Ruta de logout debe ser pública
]);

// Exportar el middleware de Clerk
export default clerkMiddleware(async (auth, request) => {
  // Si la ruta no es pública, proteger con autenticación
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Aplicar a todas las rutas excepto las estáticas
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|avif)).*)",
    // Siempre aplicar a rutas API
    "/(api|trpc)(.*)",
  ],
};
