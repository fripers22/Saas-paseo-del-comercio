/**
 * =========================================
 * MIDDLEWARE DE CLERK PARA NEXT.JS
 * =========================================
 * 
 * Este archivo es REQUERIDO para que getAuth() funcione en las APIs
 * Debe estar en la raíz del proyecto o en src/ si usas directorio src
 * 
 * @see https://clerk.com/docs/references/nextjs/clerk-middleware
 */

import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// Definir rutas públicas (no requieren autenticación)
const isPublicRoute = createRouteMatcher([
  '/',
  '/login(.*)',
  '/registro(.*)',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/plazoleta/(.*)',
  '/tienda/(.*)',
  '/store/(.*)',
  '/producto/(.*)',  // ← Productos compartibles (URLs públicas)
  '/api/plazoletas(.*)',
  '/api/contactos-empresa(.*)',
  '/api/redes-sociales(.*)',
  '/api/products(.*)',
  '/api/tiendas(.*)',
  '/api/cardsproductos(.*)',
  '/api/imagenes(.*)',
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
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|avif)).*)',
    // Siempre aplicar a rutas API
    '/(api|trpc)(.*)',
  ],
};
