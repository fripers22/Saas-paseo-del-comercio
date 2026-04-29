import { useEffect, useRef, useState } from "react";
import { SignIn, useUser } from "@clerk/nextjs";
import { useRouter } from "next/router";
import { esES } from "@clerk/localizations";
import dynamic from "next/dynamic";

const Header = dynamic(() => import("../src/shared/components/Header"), { ssr: false });

export default function Login() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const hasRedirected = useRef(false);
  
  // Detectar tema sin usar ThemeContext para evitar problemas de SSR
  const [isDark, setIsDark] = useState(false);
  
  useEffect(() => {
    const checkTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme');
      setIsDark(theme === 'dark');
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Solo ejecutar la redirección una vez
    if (isLoaded && isSignedIn && !hasRedirected.current) {
      hasRedirected.current = true;
      // Si hay redirect_url en query params, usar esa
      // Si no, redirigir a home
      const redirectUrl = router.query.redirect_url || "/";
      // Usar replace para evitar que el usuario pueda volver atrás al login
      router.replace(redirectUrl);
    }
  }, [isLoaded, isSignedIn, router]);
  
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
   33333333333333333333333333333333
  .cl-formField p {
    color: ${isDark ? "#ccc" : "#666"} !important;
  }

  /* ========== OCULTAR ELEMENTOS DE CLERK ========== */
  .cl-internal-1fpq5at {
    display: none !important;
  }

  .cl-internal-17uj465 {
    display: none !important;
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