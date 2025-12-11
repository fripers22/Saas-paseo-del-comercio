/**
 * Navigation helper for Next.js migration
 * Provides compatibility layer between react-router-dom and next/router
 */
import { useRouter } from 'next/router';
import { useCallback } from 'react';

/**
 * Custom hook that provides navigation similar to react-router-dom
 * @returns {Function} navigate function
 */
export function useNavigate() {
  const router = useRouter();

  const navigate = useCallback((path, options = {}) => {
    if (typeof path === 'string') {
      if (options.replace) {
        router.replace(path);
      } else {
        router.push(path);
      }
    } else if (typeof path === 'number') {
      // Handle navigate(-1), navigate(1), etc.
      if (path === -1) {
        router.back();
      } else if (path === 1) {
        router.forward();
      } else {
        router.go(path);
      }
    }
  }, [router]);

  return navigate;
}

/**
 * Custom hook that provides params similar to react-router-dom useParams
 * @returns {Object} route parameters
 */
export function useParams() {
  const router = useRouter();
  return router.query;
}

/**
 * Custom hook that provides location-like object similar to react-router-dom
 * @returns {Object} location object
 */
export function useLocation() {
  const router = useRouter();
  
  return {
    pathname: router.pathname,
    search: router.asPath.includes('?') ? router.asPath.split('?')[1] : '',
    hash: router.asPath.includes('#') ? router.asPath.split('#')[1] : '',
    state: router.query.state || {},
  };
}

/**
 * Link component wrapper for Next.js Link
 * Usage: import { Link } from '@/lib/navigation'
 */
export { default as Link } from 'next/link';
