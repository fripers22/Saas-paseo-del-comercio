/**
 * 🔧 Adaptador de navegación compatible con Next.js
 * 
 * Este archivo proporciona compatibilidad temporal para el código
 * que originalmente usaba react-router-dom
 */

'use client';

import NextLink from 'next/link';
import { useRouter as useNextRouter, usePathname as useNextPathname, useSearchParams as useNextSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * Componente Link compatible con react-router-dom
 * Usa el componente Link de Next.js internamente
 */
export function Link({ to, href, children, className, style, replace, onClick, ...restProps }) {
  // Usar 'to' (react-router-dom) o 'href' (Next.js)
  const linkHref = to || href;
  
  // Validación estricta: Next.js Link requiere href obligatorio
  if (!linkHref || linkHref === undefined || linkHref === null || linkHref === '') {
    // Retornar un elemento <a> simple sin href en lugar de Next.js Link
    return (
      <a
        className={className} 
        style={{ ...style, cursor: 'pointer', textDecoration: 'underline' }}
        onClick={(e) => {
          e.preventDefault();
          onClick?.(e);
        }}
        {...restProps}
      >
        {children}
      </a>
    );
  }
  
  // Validar que linkHref sea un string válido
  const validHref = typeof linkHref === 'string' ? linkHref : String(linkHref);
  
  console.log('🔍 [Link] Renderizando con href:', validHref);
  
  // No pasar props no reconocidas a NextLink
  const { target, rel, ...safeProps } = restProps;
  
  return (
    <NextLink 
      href={validHref} 
      className={className} 
      style={style}
      replace={replace}
      onClick={onClick}
      target={target}
      rel={rel}
    >
      {children}
    </NextLink>
  );
}

/**
 * Hook compatible con useNavigate() de react-router-dom
 * Usa el router de Next.js internamente
 */
export function useNavigate() {
  const router = useNextRouter();
  
  // Función de navegación compatible
  const navigate = (path, options = {}) => {
    try {
      if (options.replace) {
        router.replace(path);
      } else {
        router.push(path);
      }
    } catch (error) {
      console.error('❌ [navigate] Error:', error);
    }
  };
  
  return navigate;
}

/**
 * Hook compatible con useLocation() de react-router-dom
 * Usa hooks de Next.js internamente
 */
export function useLocation() {
  const pathname = useNextPathname();
  const searchParams = useNextSearchParams();
  const [location, setLocation] = useState({
    pathname: pathname || '/',
    search: '',
    hash: '',
    state: null,
    key: 'default'
  });
  
  console.log('🔍 [useLocation] Hook inicializado, pathname:', pathname);
  
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const search = searchParams ? `?${searchParams.toString()}` : '';
    const hash = window.location.hash;
    
    setLocation({
      pathname: pathname || '/',
      search,
      hash,
      state: null, // Next.js no soporta state de la misma forma
      key: pathname || 'default'
    });
    
    console.log('🔍 [useLocation] Location actualizada:', { pathname, search, hash });
  }, [pathname, searchParams]);
  
  return location;
}

/**
 * Hook compatible con useParams() de react-router-dom
 */
export function useParams() {
  // En Next.js, los params se obtienen de manera diferente
  // Por ahora retornamos un objeto vacío para evitar errores
  return {};
}
