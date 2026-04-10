import { useEffect, useRef } from "react";
import { SignIn, useUser } from "@clerk/nextjs";
import { useRouter } from "next/router";
import { esES } from "@clerk/localizations";
import Header from "../src/shared/components/Header";
import { useTheme } from "../src/shared/context/ThemeContext";

export default function Login() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const { isDark } = useTheme();
  const hasRedirected = useRef(false);

  const getReturnToLoginUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.pathname}${window.location.search}${window.location.hash}`;
    }

    const redirectFromQuery = Array.isArray(router.query.redirect_url)
      ? router.query.redirect_url[0]
      : router.query.redirect_url;
    const entrepreneurFromQuery = Array.isArray(router.query.entrepreneur)
      ? router.query.entrepreneur[0]
      : router.query.entrepreneur;

    const params = new URLSearchParams();
    if (redirectFromQuery) params.set('redirect_url', String(redirectFromQuery));
    if (entrepreneurFromQuery) params.set('entrepreneur', String(entrepreneurFromQuery));

    const query = params.toString();
    return query ? `/login?${query}` : '/login';
  };

  const normalizeRedirectPath = (redirectValue) => {
    if (!redirectValue || typeof redirectValue !== 'string') return '/';

    try {
      if (redirectValue.startsWith('/')) {
        return redirectValue;
      }

      const parsed = new URL(redirectValue);
      return `${parsed.pathname || '/'}${parsed.search || ''}`;
    } catch {
      return '/';
    }
  };

  const isEntrepreneurIntentRoute = (path) => {
    const normalizedPath = String(path || '').toLowerCase();
    return normalizedPath.startsWith('/dashboard') || normalizedPath.startsWith('/crear-tienda');
  };

  useEffect(() => {
    if (!router.isReady) return;

    // Solo ejecutar la redirección una vez
    if (isLoaded && isSignedIn && !hasRedirected.current) {
      hasRedirected.current = true;

      const runRedirect = async () => {
        const queryRedirectFromLocation = typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('redirect_url')
          : null;
        const queryEntrepreneurFromLocation = typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('entrepreneur')
          : null;
        const hashParams = typeof window !== 'undefined' && window.location.hash
          ? new URLSearchParams(window.location.hash.replace(/^#\/?\??/, ''))
          : null;
        const queryRedirectFromHash = hashParams?.get('redirect_url') || null;
        const queryEntrepreneurFromHash = hashParams?.get('entrepreneur') || null;
        const entrepreneurIntentFromStorage = typeof window !== 'undefined'
          ? window.sessionStorage.getItem('postLoginEntrepreneurIntent') === '1'
          : false;

        const requestedPath = normalizeRedirectPath(
          Array.isArray(router.query.redirect_url)
            ? router.query.redirect_url[0]
            : (router.query.redirect_url || queryRedirectFromLocation || queryRedirectFromHash)
        );
        const entrepreneurIntent = isEntrepreneurIntentRoute(requestedPath)
          || router.query.entrepreneur === '1'
          || queryEntrepreneurFromLocation === '1'
          || queryEntrepreneurFromHash === '1'
          || entrepreneurIntentFromStorage;

        try {
          const res = await fetch('/api/usuarios/legal-verification/my', {
            method: 'GET',
            credentials: 'include',
          });

          const data = await res.json();
          const isAdmin = Boolean(data?.data?.is_admin);
          const status = data?.data?.estado_verificacion;
          const isEntrepreneur = Boolean(data?.data?.is_entrepreneur);
          const canAccess = Boolean(data?.data?.can_access_entrepreneur_features);
          const isInEntrepreneurFlow = Boolean(data?.data?.is_in_entrepreneur_flow);

          if (isAdmin) {
            if (typeof window !== 'undefined') {
              window.sessionStorage.removeItem('postLoginEntrepreneurIntent');
            }
            router.replace('/');
            return;
          }

          if ((isEntrepreneur || isInEntrepreneurFlow) && !canAccess && status !== 'aprobado') {
            if (typeof window !== 'undefined') {
              window.sessionStorage.removeItem('postLoginEntrepreneurIntent');
            }
            router.replace('/verificacion-emprendimiento');
            return;
          }

          if (entrepreneurIntent && status !== 'aprobado') {
            if (typeof window !== 'undefined') {
              window.sessionStorage.removeItem('postLoginEntrepreneurIntent');
            }
            router.replace('/verificacion-emprendimiento');
            return;
          }
        } catch {
          // Si hay intención de emprendedor, preferimos enviar al formulario
          // incluso cuando la consulta de estado falle temporalmente.
          if (entrepreneurIntent) {
            if (typeof window !== 'undefined') {
              window.sessionStorage.removeItem('postLoginEntrepreneurIntent');
            }
            router.replace('/verificacion-emprendimiento');
            return;
          }
        }

        // Si hay redirect_url en query params, usar esa. Si no, redirigir a home.
        const redirectUrl = requestedPath;
        if (typeof window !== 'undefined') {
          window.sessionStorage.removeItem('postLoginEntrepreneurIntent');
        }
        // Usar replace para evitar que el usuario pueda volver atrás al login
        router.replace(redirectUrl);
      };

      runRedirect();
    }
  }, [isLoaded, isSignedIn, router, router.isReady]);
  
  // No mostrar nada mientras carga o si ya está logueado (evitar parpadeo)
  if (!isLoaded || isSignedIn) {
    return null;
  }

  return (
    <>
      <Header />

      <div className="login-container">
        <div className="login-overlay" />

        <div className="login-content-wrapper">
          {/* ✨ CONTENEDOR CON BORDE ANIMADO GIRATORIO */}
          <div className="rotating-border-container">
            <div className="rotating-border-wrapper">
              {/* Doble capa de animación */}
              <div className="rotating-border-layer rotating-border-layer-1"></div>
              <div className="rotating-border-layer rotating-border-layer-2"></div>
              
              {/* Contenido interno */}
              <div className="rotating-border-inner">
                <SignIn
                  routing="hash"
                  forceRedirectUrl={getReturnToLoginUrl()}
                  fallbackRedirectUrl={getReturnToLoginUrl()}
                  localization={esES}
                  appearance={{
                    variables: {
                      colorPrimary: "#D4AF37",
                      borderRadius: "12px",
                      colorBackground: isDark ? "#1a1a1a" : "#ffffff",
                      colorText: isDark ? "#ffffff" : "#333333",
                      colorInputBackground: isDark ? "#2a2a2a" : "#f9f9f9",
                      colorInputText: isDark ? "#ffffff" : "#333333",
                    },
                  }}
                />
              </div>
            </div>
          </div>

          <div className="login-help-text">
            Ingresa con tu cuenta para acceder a todas las funcionalidades
          </div>
        </div>
      </div>
      

<style jsx global>{`
  /* ========== ESTILOS GLOBALES ========== */

.login-container {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;

  background-image: url("/assets/ImagesBackgroundHome/difuminada2.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

  /* ========== CONTENEDOR PRINCIPAL ========== */
  .login-container {
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
  }

  /* ========== OVERLAY OSCURO ========== */
.login-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(3px);
}


  /* ========== CONTENEDOR DE CONTENIDO ========== */
  .login-content-wrapper {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: 20px;
  }

  /* ========== TEXTO DE AYUDA ========== */
  .login-help-text {
    margin-top: 25px;
    color: ${isDark ? "#ccc" : "#666"};
    font-size: 16px;
    max-width: 400px;
    margin-left: auto;
    margin-right: auto;
  }

  /* ========== BORDE GIRATORIO ANIMADO ========== */
  .rotating-border-container {
    position: relative;
    width: fit-content;
    border-radius: 20px;
    overflow: hidden;
    padding: 4px;
    margin: 0 auto;
  }

  .rotating-border-wrapper {
    position: relative;
    border-radius: 20px;
    padding: 4px;
  }

  .rotating-border-layer {
    position: absolute;
    width: 180%;
    height: 180%;
    top: -40%;
    left: -40%;
    border-radius: 20px;
    z-index: 1;
  }

  .rotating-border-layer-1 {
    background: conic-gradient(
      transparent,
      transparent,
      transparent,
      #D4AF37
    );
    animation: rotateBorder 6s linear infinite;
  }

  .rotating-border-layer-2 {
    background: conic-gradient(
      transparent,
      transparent,
      transparent,
      #FFD700
    );
    animation: rotateBorder 6s linear infinite;
    animation-delay: -3s;
  }

  @keyframes rotateBorder {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  .rotating-border-inner {
    position: relative;
    z-index: 2;
    background: ${
      isDark 
        ? "linear-gradient(135deg, #1a1a1a, #2a2a2a)" 
        : "linear-gradient(135deg, #ffffff, #f5f5f5)"
    };
    border-radius: 16px;
    padding: 2px;
    overflow: hidden;
    min-width: 380px;
  }

  /* ========== AJUSTES PARA CLERK FORM ========== */
  .cl-rootBox,
  .cl-card {
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
  }

  .cl-headerSubtitle,
  .cl-formField p {
    color: ${isDark ? "#ccc" : "#666"} !important;
  }

  /* ========== RESPONSIVE ========== */
  @media (max-width: 768px) {
    .rotating-border-inner {
      min-width: 320px;
      padding: 15px;
    }
    
    .rotating-border-container {
      padding: 3px;
    }
    
    .login-content-wrapper {
      padding: 15px;
    }
    
    .login-help-text {
      font-size: 14px;
      padding: 0 20px;
    }
  }

  @media (max-width: 480px) {
    .rotating-border-inner {
      min-width: 280px;
      padding: 12px;
    }
    
    body {
      background-attachment: scroll;
    }
  }

  /* ========== ANIMACIÓN DE ENTRADA ========== */
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .login-content-wrapper {
    animation: fadeIn 0.5s ease-out;
  }
`}</style>
    </>
  );
}