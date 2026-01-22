import { SignIn, useUser } from "@clerk/nextjs";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { esES } from "@clerk/localizations";
import { ArrowLeft } from "lucide-react";


export default function Login() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
const [isDark, setIsDark] = useState(() => {
  if (typeof window === "undefined") return false;
  return document.documentElement.classList.contains("dark");
});

  const toggleTheme = () => setIsDark(!isDark);

useEffect(() => {
  const root = document.documentElement;

  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}, [isDark]);


  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace("/");
    }
  }, [isLoaded, isSignedIn, router]);

  const handleGoBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log('Buscando:', searchQuery);
    }
  };

  const handleLogoClick = () => {
    router.push('/');
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  if (!isLoaded) return null;

  return (
    <>
      {/* Header del Dashboard */}
      <header className="site-header">
        <div className="header-container">

          <div className="header-left">
         

            {/* Logo */}
            <div className="header-logo" onClick={handleLogoClick}>
              <h1 className="header-logo-text">Paseo del Comercio</h1>
            </div>
          </div>
          {/* Contenedor Central: Búsqueda */}
          <div className="header-center">
            {/* Contenedor de búsqueda con botón de menú para móviles */}
            <div className="header-search-wrapper">
              {/* Barra de búsqueda */}
              <div className="header-search">
                <form onSubmit={handleSearch} className="search-form">
                  <input
                    type="search"
                    inputMode="search"
                    className="search-input"
                    placeholder="Buscar tiendas, productos o servicios..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setShowSearch(true)}
                    onBlur={() => setTimeout(() => setShowSearch(false), 200)}
                    autoComplete="off"
                  />
                  <button type="submit" className="search-btn" aria-label="Buscar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                    </svg>
                  </button>
                </form>
              </div>

              {/* Botón de menú hamburguesa (solo visible en móviles) */}
              <button 
                className="mobile-menu-btn" 
                onClick={toggleMenu}
                aria-label="Abrir menú"
                aria-expanded={menuOpen}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {menuOpen ? (
                    // Icono X cuando está abierto
                    <>
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </>
                  ) : (
                    // Icono hamburguesa cuando está cerrado
                    <>
                      <line x1="3" y1="12" x2="21" y2="12"/>
                      <line x1="3" y1="6" x2="21" y2="6"/>
                      <line x1="3" y1="18" x2="21" y2="18"/>
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Contenedor Derecho: Tema + Auth */}
          <div className="header-right">
            {/* Botón de cambio de tema */}
           <button 
  className="theme-toggle-btn" 
  onClick={toggleTheme}
  aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
  title={isDark ? 'Modo Día' : 'Modo Noche'}
>
              <div className="theme-toggle-icon">
{isDark ? ( 
  // Icono de Luna (modo noche) - cuando está en modo oscuro
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
) : (
  // Icono de Sol (modo día) - cuando está en modo claro
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/>
    <line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/>
    <line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
)}
                
              </div>
            </button>

            {/* Botones de autenticación */}
          
          </div>
        </div>

        {/* Backdrop para menú móvil */}
        {menuOpen && <div className="mobile-menu-backdrop" onClick={toggleMenu} />}

        {/* Menú desplegable para móviles */}
        <div className={`mobile-menu ${menuOpen ? 'mobile-menu--open' : ''}`}>
          {/* Botones de autenticación */}
        

          {/* Botón de tema */}
          <div className="mobile-menu-item">
            <button className="mobile-menu-theme-btn" onClick={toggleTheme}>
              <div className="theme-toggle-icon">
               {isDark ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5"/>
                    <line x1="12" y1="1" x2="12" y2="3"/>
                    <line x1="12" y1="21" x2="12" y2="23"/>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                    <line x1="1" y1="12" x2="3" y2="12"/>
                    <line x1="21" y1="12" x2="23" y2="12"/>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                  </svg>
                )}
              </div>
             <span>{isDark ? 'Día' : 'Noche'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Botón volver debajo del header */}
<div className="login-back-section">

  <button
  className="category-back-btn"
  onClick={handleGoBack}
  aria-label="Volver"
>
  ←
</button>

</div>


      {/* Contenido principal de Login */}
      <div className="login-container">
        {/* Overlay oscuro */}
        <div className="login-overlay" />

{/* Contenedor principal centrado */}
<div className="login-content-wrapper">
  {/* === NUEVO BOTÓN VOLVER DEBAJO DEL HEADER === */}



  
  {/* Contenedor con borde negro, dorado y blanco */}
  <div className="login-card-border">
            {/* Card interna */}
            <div className="login-card-inner">
              <div className="login-card-content">
                <SignIn
                  routing="hash"
                  signInForceRedirectUrl="/"
                  localization={esES}
                  appearance={{
                    layout: {
                      socialButtonsPlacement: "top",
                      socialButtonsVariant: "blockButton",
                      logoPlacement: "inside",
                      showLastUsed: false,
                      socialButtonsSpacing: "separate",
                      socialButtonsBlockAlignment: "center",
                      socialButtonsBlockPosition: "separate",
                    },
                    variables: {
                      fontFamily: "Inter, system-ui, sans-serif",
                      fontSize: "clamp(13px, 1.1vw, 16px)",
                      colorPrimary: "#D4AF37",
                      colorBackground: "#0f172a",
                      colorText: "#e5e7eb",
                      colorTextSecondary: "#9ca3af",
                      colorInputBackground: "#020617",
                      colorInputText: "#e5e7eb",
                      borderRadius: "10px",
                    },
                    elements: {
                      card: {
                        backgroundColor: "#0f172a",
                        boxShadow: "none",
                        width: "100%",
                        maxWidth: "100%",
                        overflow: "hidden",
                        padding: "clamp(12px, 4vw, 24px)",
                      },
                      header: {
                        textAlign: "center",
                      },
                      headerTitle: {
                        fontSize: "clamp(1.5rem, 4vw, 1.8rem)",
                        fontWeight: "700",
                        color: "#ffffff",
                        textAlign: "center",
                      },
                      headerSubtitle: {
                        color: "#9ca3af",
                        textAlign: "center",
                        marginTop: "8px",
                        fontSize: "clamp(0.85rem, 2vw, 1rem)",
                      },
                      logoBox: {
                        justifyContent: "center",
                        marginBottom: "clamp(8px, 2vw, 12px)",
                      },
                      socialButtonsBlock: {
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                        marginTop: "clamp(16px, 4vw, 20px)",
                        width: "100%",
                      },
                      socialButtonsBlockButton: {
                        backgroundColor: "#020617",
                        border: "1px solid #1e293b",
                        borderRadius: "10px",
                        height: "clamp(42px, 10vw, 46px)",
                        minHeight: "clamp(42px, 10vw, 46px)",
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-start",
                        padding: "0 clamp(12px, 3vw, 16px)",
                        "&:hover": {
                          borderColor: "#D4AF37",
                          backgroundColor: "#0f172a",
                        },
                      },
                      socialButtonsBlockButtonText: {
                        fontSize: "clamp(0.85rem, 2.5vw, 0.95rem)",
                        fontWeight: "500",
                        color: "#e5e7eb",
                        flex: 1,
                        textAlign: "center",
                        marginLeft: "clamp(-12px, -3vw, -16px)",
                      },
                      socialButtonsBlockButtonArrow: {
                        display: "none",
                      },
                      socialButtonsBlockButtonIcon: {
                        width: "clamp(18px, 4vw, 20px)",
                        height: "clamp(18px, 4vw, 20px)",
                        marginRight: "clamp(10px, 2.5vw, 12px)",
                        flexShrink: 0,
                      },
                      dividerLine: {
                        backgroundColor: "#1e293b",
                        margin: "clamp(16px, 4vw, 24px) 0",
                      },
                      dividerText: {
                        color: "#9ca3af",
                        fontSize: "clamp(0.8rem, 2vw, 0.9rem)",
                      },
                      formFieldRow: {
                        marginBottom: "clamp(14px, 3vw, 18px)",
                      },
                      formFieldLabel: {
                        color: "#e5e7eb",
                        fontSize: "clamp(0.85rem, 2.5vw, 0.95rem)",
                        fontWeight: "500",
                        marginBottom: "6px",
                      },
                      formFieldInput: {
                        backgroundColor: "#020617",
                        borderColor: "#1e293b",
                        color: "#e5e7eb",
                        borderRadius: "10px",
                        height: "clamp(42px, 10vw, 46px)",
                        fontSize: "clamp(0.9rem, 2.5vw, 1rem)",
                        padding: "0 clamp(12px, 3vw, 16px)",
                        "&:focus": {
                          borderColor: "#D4AF37",
                          boxShadow: "0 0 0 3px rgba(212, 175, 55, 0.2)",
                        },
                      },
                      formFieldInputShowPasswordButton: {
                        color: "#9ca3af",
                        "&:hover": {
                          color: "#D4AF37",
                        },
                      },
                      formButtonPrimary: {
                        backgroundColor: "#D4AF37",
                        color: "#000000",
                        borderRadius: "10px",
                        fontWeight: "600",
                        height: "clamp(44px, 10vw, 48px)",
                        fontSize: "clamp(0.9rem, 2.5vw, 1rem)",
                        marginTop: "8px",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          backgroundColor: "#B7950B",
                          color: "#000000",
                          transform: "translateY(-1px)",
                          boxShadow: "0 6px 20px rgba(212, 175, 55, 0.4)",
                        },
                      },
                      formFieldAction: {
                        marginBottom: "4px",
                      },
                      formFieldHintText: {
                        color: "#9ca3af",
                        fontSize: "clamp(0.75rem, 2vw, 0.85rem)",
                      },
                      formFieldSuccessText: {
                        color: "#10b981",
                      },
                      formFieldErrorText: {
                        color: "#ef4444",
                      },
                      footer: {
                        paddingTop: "16px",
                        borderTop: "1px solid #1e293b",
                      },
                      footerActionText: {
                        color: "#9ca3af",
                        fontSize: "clamp(0.85rem, 2.5vw, 0.95rem)",
                        textAlign: "center",
                      },
                      footerActionLink: {
                        color: "#D4AF37",
                        fontWeight: "600",
                        fontSize: "clamp(0.85rem, 2.5vw, 0.95rem)",
                        "&:hover": {
                          color: "#B7950B",
                          textDecoration: "underline",
                        },
                      },
                      identityPreviewEditButton: {
                        color: "#D4AF37",
                        "&:hover": {
                          backgroundColor: "rgba(212, 175, 55, 0.1)",
                        },
                      },
                      alert: {
                        backgroundColor: "#1e293b",
                        borderColor: "#334155",
                        borderRadius: "10px",
                      },
                      alertText: {
                        color: "#e5e7eb",
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>

          {/* Texto de ayuda o información adicional */}
          <div className="login-help-text">
            <p>
              Ingresa con tu cuenta para acceder a todas las funcionalidades
            </p>
          </div>
        </div>

        <style jsx global>{`
          /* ========== HEADER ESTILOS ========== */
          @media (max-width: 768px) {
  .login-back-section {
    position: relative;   /* ← clave */
    top: 0;
    left: 0;
    margin: 12px auto 0;
    width: 100%;
    justify-content: center;
    z-index: 1;           /* por debajo del header */
  }
}

.login-back-section {
  position: fixed;           /* 👈 CLAVE */
  top: 92px;                 /* justo debajo del header */
  left: 16px;
  z-index: 11000;            /* 👈 mayor que el header */
  display: flex;
  align-items: center;
}


.login-back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(212, 175, 55, 0.15);
  border: 2px solid #D4AF37;
  color: #D4AF37;
  padding: 8px 14px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.login-back-btn:hover {
  background: rgba(212, 175, 55, 0.25);
  border-color: #F4C542;
  color: #F4C542;
  transform: translateY(-2px);
}

:root {
  --bg-primary: #ffffff;
  --text-primary: #000000;

  --header-bg: #ffffff;
  --header-text: #000000;

  --btn-bg: #ffffff;
  --btn-text: #000000;
  --btn-border: #d0d0d0;
}

.dark {
  --bg-primary: #0f172a;
  --text-primary: #e5e7eb;

  --header-bg: #0f172a;
  --header-text: #e5e7eb;

  --btn-bg: #020617;
  --btn-text: #e5e7eb;
  --btn-border: #1e293b;
}

          
/* Botón de cambio de tema */
.theme-toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  padding: 0;
  margin: 0;
  background: linear-gradient(135deg, #1a1a1a, #000000);
  border: 2px solid #333333;
  border-radius: 50%;
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3), 0 0 15px rgba(0, 0, 0, 0.2);
  width: 40px;
  height: 40px;
  position: relative;
  z-index: 2;
}

.theme-toggle-btn:hover {
  background: linear-gradient(135deg, #2a2a2a, #1a1a1a);
  border-color: #444444;
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4), 0 0 20px rgba(0, 0, 0, 0.3);
}

.theme-toggle-btn:active {
  transform: scale(0.95);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.theme-toggle-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  transition: transform 0.3s ease;
}

.theme-toggle-btn:hover .theme-toggle-icon {
  transform: rotate(20deg) scale(1.1);
}

.theme-toggle-btn > span {
  display: none;
}

.theme-toggle-icon svg {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.5));
  color: inherit;
}

          .header-container {
            max-width: 100%;
            margin: 0;
           padding: 0.75rem clamp(16px, 2vw, 40px);
            display: grid;
            grid-template-columns: auto 1fr auto;
            align-items: center;
            gap: 1.5rem;
            position: relative;
            overflow-x: hidden;
          }

          /* Logo */
          .header-logo {
            cursor: pointer;
            flex-shrink: 0;
            position: relative;
            z-index: 2;
          }

          .header-logo-text {
            font-family: 'Playfair Display', serif;
            font-size: 1.25rem;
            font-weight: 700;
            color: #D4AF37;
            margin: 0;
            letter-spacing: 2px;
            text-transform: uppercase;
            transition: color 0.3s ease;
          }

          .header-logo:hover .header-logo-text {
            color: #F4C542;
          }

          /* Contenedor izquierdo: Logo */
          /* Contenedor izquierdo: Logo */
          .header-left {
            display: flex;
            align-items: center;
            gap: 1rem;
            position: relative;
          }

          /* Botón Volver */
          .login-back-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            background: rgba(212, 175, 55, 0.1);
            border: 2px solid #D4AF37;
            border-radius: 8px;
            color: #D4AF37;
            font-size: 1.2rem;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.3s ease;
            flex-shrink: 0;
          }

          .login-back-btn:hover {
            background: rgba(212, 175, 55, 0.2);
            border-color: #F4C542;
            color: #F4C542;
            transform: translateY(-2px);
          }
          /* Contenedor central: Búsqueda */
          .header-center {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            overflow-x: hidden;
          }

          /* Contenedor derecho: Tema + Auth */
          .header-right {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          /* Barra de búsqueda - Centrada */
.header-search {
  position: relative;
  max-width: min(750px, 90vw);
  width: 100%;
  margin: 0 auto;
  z-index: 1;
}
          .search-form {
            position: relative;
            display: block;
            width: 100%;
            box-sizing: border-box;
            z-index: 1;
          }

          .search-input {
            background: var(--bg-primary);
  color: var(--text-primary);
            width: 100%;
            height: 45px;
            padding: 0.75rem 2.5rem 0.75rem 1.25rem;
          
            border: 2px solid #d0d0d0;
            border-radius: 25px;
            
            font-size: 1rem;
            font-weight: 400;
            transition: all 0.3s ease;
            outline: none;
            box-sizing: border-box;
            min-height: 45px;
            max-height: 45px;
            position: relative;
            z-index: 2;
            pointer-events: auto;
            user-select: text;
          }

          .search-input::placeholder {
            color: color-mix(in srgb, var(--text-primary) 60%, transparent);
            font-weight: 400;
            transition: color 0.3s ease;
          }

          .search-input:focus {
            outline: none;
            border-color: #ffd700;
            box-shadow: 0 0 0 3px rgba(255, 215, 0, 0.2);
          }

          .search-btn {
            position: absolute;
            right: 0.65rem;
            top: 50%;
            transform: translateY(-50%);
            background: transparent !important;
            background-color: transparent !important;
            border: none;
            color: var(--text-primary) !important;
            cursor: pointer;
            padding: 0;
            display: flex;
            align-items: center;
            justify-content: flex-end;
            pointer-events: auto;
            height: 24px;
            width: 24px;
            margin: 0;
            outline: none;
            box-shadow: none !important;
          }

          .search-btn:hover,
          .search-btn:focus,
          .search-btn:active {
            background: transparent !important;
            background-color: transparent !important;
            box-shadow: none !important;
            outline: none !important;
            color: #000000 !important;
            transform: translateY(-50%) !important;
          }

          .search-btn svg {
            width: 20px;
            height: 20px;
            stroke-width: 2.5;
            display: block;
            color: inherit;
            stroke: currentColor;
            transform: none !important;
          }

          /* Botón de cambio de tema */
          .theme-toggle-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0;
            padding: 0;
            margin: 0;
            background: linear-gradient(135deg, #1a1a1a, #000000);
            border: 2px solid #333333;
            border-radius: 50%;
            color: #ffffff;
            font-size: 0.85rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            white-space: nowrap;
            flex-shrink: 0;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3), 0 0 15px rgba(0, 0, 0, 0.2);
            width: 40px;
            height: 40px;
            position: relative;
            z-index: 2;
          }

          .theme-toggle-btn:hover {
            background: linear-gradient(135deg, #2a2a2a, #1a1a1a);
            border-color: #444444;
            transform: scale(1.05);
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4), 0 0 20px rgba(0, 0, 0, 0.3);
          }

          .theme-toggle-btn:active {
            transform: scale(0.95);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
          }

          .theme-toggle-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 22px;
            height: 22px;
            transition: transform 0.3s ease;
          }

          .theme-toggle-btn:hover .theme-toggle-icon {
            transform: rotate(20deg) scale(1.1);
          }

          .theme-toggle-btn > span {
            display: none;
          }

          .theme-toggle-icon svg {
            width: 100%;
            height: 100%;
            filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.5));
            color: inherit;
          }

          /* Botones de autenticación */
          .header-auth {
            display: flex;
            gap: 0.75rem;
            flex-shrink: 0;
            margin-left: 0;
            margin-right: 0;
          }

          .auth-btn {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.65rem 1.25rem;
            border-radius: 8px;
            font-size: 0.85rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            white-space: nowrap;
            letter-spacing: 0.5px;
            border: 1px solid #D4AF37;
            background: transparent;
            color: #D4AF37;
          }

          .auth-btn svg {
            flex-shrink: 0;
          }

          .auth-btn:hover {
            background: rgba(212, 175, 55, 0.1);
            border-color: #F4C542;
            color: #F4C542;
            transform: translateY(-1px);
          }

          /* ========== LOGIN CONTAINER ESTILOS ========== */
.login-container {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  min-height: 100svh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-image: url("/assets/ImagesBackgroundHome/difuminada2.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  z-index: 999;
  padding: 20px;
  padding-top: 120px;
  overflow-y: auto;
  overflow-x: hidden;
  box-sizing: border-box;
  transition: background-color 0.3s ease, color 0.3s ease;
}

          .login-overlay {
            position: absolute;
            inset: 0;
            background-color: rgba(0,0,0,0.55);
          }

          .login-content-wrapper {
            position: relative;
            z-index: 1;
            width: min(420px, 95vw);
            min-width: 280px;
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 0 10px;
            box-sizing: border-box;
            overflow-x: hidden;
          }
          
.login-back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(212, 175, 55, 0.1);
  border: 2px solid #D4AF37;
  border-radius: 8px;
  color: #D4AF37;
  cursor: pointer;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.login-back-btn:hover {
  background: rgba(212, 175, 55, 0.2);
  border-color: #F4C542;
  color: #F4C542;
  transform: translateY(-2px);
}

.login-back-btn svg {
  flex-shrink: 0;
}


/* Responsive para el botón */
@media (max-width: 768px) {
  .login-back-section {
    padding-left: 0;
    justify-content: center;
  }
  
  .login-back-btn {
    font-size: 0.9rem;
    padding: 8px 14px;
  }
}

          .login-card-border {
            position: relative;
            width: 100%;
            padding: 3px;
            border-radius: 16px;
            background: linear-gradient(90deg, #000000, #D4AF37, #FFFFFF, #D4AF37, #000000);
            background-size: 300% 300%;
            animation: borderGlow 8s ease infinite;
            box-shadow: 0 20px 60px rgba(212, 175, 55, 0.2);
            max-width: 100%;
            box-sizing: border-box;
            overflow: hidden;
          }

          .login-card-inner {
            border-radius: 14px;
            overflow: hidden;
            background-color: #0f172a;
            width: 100%;
            box-sizing: border-box;
          }

          .login-card-content {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 12px 0;
            width: 100%;
            overflow: hidden;
          }

          .login-help-text {
            margin-top: clamp(16px, 4vw, 24px);
            text-align: center;
            color: #9ca3af;
            font-size: clamp(0.8rem, 2vw, 0.9rem);
            max-width: 380px;
            line-height: 1.5;
            padding: 0 15px;
            width: 100%;
            box-sizing: border-box;
            overflow: hidden;
          }

          /* ========== RESPONSIVE HEADER ========== */
          @media (max-width: 1024px) {
            .header-container {
              gap: 1rem;
              overflow-x: hidden;
            }

            .header-logo-text {
              font-size: 1.1rem;
            }

            .auth-btn {
              padding: 0.6rem 1rem;
              font-size: 0.8rem;
            }

          }

          @media (max-width: 768px) {
/* ========== HEADER ESTILOS ========== */
.site-header {
  background: var(--header-bg);
  border-bottom: 2px solid #D4AF37;
  position: sticky;
  top: 0;
  z-index: 10500;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

            .header-container {
              display: flex;
              flex-direction: column;
              gap: 0.75rem;
              padding: 0.9rem 1rem;
              position: relative;
              overflow-x: hidden;
            }

            .header-left {
              order: 1;
              width: 100%;
              flex-direction: column;
              gap: 0;
              overflow: hidden;
            }

            .header-logo {
              width: 100%;
              text-align: center;
              margin: 0.5rem 0 0.75rem 0;
              overflow: hidden;
            }

            .header-logo-text {
              font-size: 1.5rem;
              letter-spacing: 3px;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            .header-center {
              order: 2;
              width: 100%;
              justify-content: flex-start;
              overflow-x: hidden;
            }

            .header-search-wrapper {
              width: 100%;
              display: flex;
              gap: 0.75rem;
              align-items: center;
              overflow-x: hidden;
            }

.header-search {
  flex: 1;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  position: relative;
  left: auto;
  transform: none;
  z-index: 10;
  overflow: hidden;
}

            .search-input {
              height: 44px;
              min-height: 44px;
              max-height: 44px;
              font-size: 0.95rem;
              pointer-events: auto;
              width: 100%;
            }

            .search-input::placeholder {
              font-size: 0.9rem;
            }

.mobile-menu-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  min-width: 44px;
  background: #D4AF37;
  border: 2px solid #D4AF37;
  border-radius: 8px;
  color: #000000;
  cursor: pointer;
  transition: all 0.3s ease;
  flex-shrink: 0;
  overflow: hidden;
  margin-left: 0.5rem;
}

            .header-right {
              display: none !important;
            }

            .mobile-menu-btn svg {
              width: 24px;
              height: 24px;
            }

            .mobile-menu-backdrop {
              position: fixed;
              top: 130px;
              left: 0;
              right: 0;
              bottom: 0;
              background: rgba(0, 0, 0, 0.5);
              backdrop-filter: blur(8px);
              z-index: 998;
              animation: backdropFadeIn 0.3s ease;
            }

            @keyframes backdropFadeIn {
              from {
                opacity: 0;
                backdrop-filter: blur(0px);
              }
              to {
                opacity: 1;
                backdrop-filter: blur(8px);
              }
            }

            .mobile-menu {
              position: fixed;
              top: auto;
              left: 0;
              right: 0;
              width: 100vw;
              max-height: 0;
              overflow: hidden;
              opacity: 0;
              transition: max-height 0.4s ease, opacity 0.3s ease;
              background: #0f172a;
              border-radius: 0;
              z-index: 999;
            }

            .mobile-menu--open {
              max-height: 600px;
              opacity: 1;
              margin-top: 0;
              padding: 1rem 0;
              display: flex;
              flex-direction: column;
              align-items: center;
              overflow: hidden;
            }

            .mobile-menu-item {
              margin-bottom: 0.85rem;
              display: flex;
              justify-content: center;
              align-items: center;
              width: 100%;
              overflow: hidden;
            }

            .mobile-menu-item:last-child {
              margin-bottom: 0;
            }

            .mobile-menu-auth-btn {
              width: 90%;
              max-width: 350px;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 0.75rem;
              padding: 0.85rem 1.25rem;
              margin: 0;
              border-radius: 8px;
              font-size: 0.95rem;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.3s ease;
              min-height: 50px;
              background: transparent;
              border: 2px solid #D4AF37;
              color: #D4AF37;
              overflow: hidden;
            }

            .mobile-menu-auth-btn svg {
              width: 20px;
              height: 20px;
              flex-shrink: 0;
            }

            .mobile-menu-theme-btn {
              width: 90%;
              max-width: 350px;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 0.75rem;
              padding: 0.85rem 1.25rem;
              margin: 0;
              background: rgba(212, 175, 55, 0.1);
              border: 2px solid #D4AF37;
              border-radius: 8px;
              color: #D4AF37;
              font-size: 0.95rem;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.3s ease;
              min-height: 50px;
              overflow: hidden;
            }

            .mobile-menu-theme-btn .theme-toggle-icon {
              width: 20px;
              height: 20px;
            }

.login-container {
  padding-top: 140px;
  padding-left: 10px;
  padding-right: 10px;
  overflow-x: hidden;
  min-height: 100svh;
  height: auto;
}

.login-card-border {
  max-width: 100%;
  margin: 0 auto;
}

.login-help-text {
  padding: 0 10px;
  word-wrap: break-word;
}
          }

          @media (max-width: 480px) {
            .header-container {
              padding: 0.8rem 0.85rem;
              gap: 0.75rem;
              overflow-x: hidden;
            }

            .header-logo-text {
              font-size: 1.35rem;
              letter-spacing: 2.5px;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            .header-search-wrapper {
              gap: 0.6rem;
              overflow-x: hidden;
            }

            .search-input {
              font-size: 0.9rem;
              padding: 0.7rem 2.5rem 0.7rem 1rem;
              height: 42px;
              min-height: 42px;
              max-height: 42px;
              width: 100%;
            }

            .search-input::placeholder {
              font-size: 0.85rem;
            }

            .search-btn {
              right: 0.6rem;
              height: 20px;
              width: 20px;
            }

            .search-btn svg {
              width: 18px;
              height: 18px;
            }

            .mobile-menu-btn {
              width: 42px;
              height: 42px;
              min-width: 42px;
              overflow: hidden;
            }

            .mobile-menu-btn svg {
              width: 22px;
              height: 22px;
            }

            .mobile-menu-auth-btn,
            .mobile-menu-theme-btn {
              padding: 0.75rem 1rem;
              min-height: 48px;
              font-size: 0.9rem;
              overflow: hidden;
            }

            .mobile-menu-auth-btn svg {
              width: 18px;
              height: 18px;
            }

            .login-container {
              padding-top: 130px;
              overflow-x: hidden;
            }
          }

          @media (max-width: 600px) {
            .header-search {
              min-width: 0;
              max-width: 100%;
            }
          }

          @media (min-width: 769px) {
            .mobile-menu-btn {
              display: none;
            }

            .header-search-wrapper {
              display: contents;
            }

            .mobile-menu {
              display: none !important;
            }
          }

          /* ========== ANIMACIONES Y ESTILOS GLOBALES ========== */
          @keyframes borderGlow {
            0% {
              background-position: 0% 50%;
            }
            50% {
              background-position: 100% 50%;
            }
            100% {
              background-position: 0% 50%;
            }
          }

          /* Estilos Clerk */
          .cl-rootBox {
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
          }

          .cl-card {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
            transform-origin: center !important;
            overflow: hidden !important;
          }

          .cl-socialButtonsBlock {
            width: 100% !important;
            display: flex !important;
            flex-direction: column !important;
            gap: clamp(8px, 2vw, 12px) !important;
            margin-top: clamp(16px, 4vw, 20px) !important;
            overflow: hidden !important;
          }

          .cl-socialButtonsBlockButton {
            width: 100% !important;
            min-width: 100% !important;
            max-width: 100% !important;
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            padding: 0 clamp(12px, 3vw, 16px) !important;
            box-sizing: border-box !important;
            height: clamp(42px, 10vw, 46px) !important;
            min-height: clamp(42px, 10vw, 46px) !important;
            overflow: hidden !important;
          }

          .cl-socialButtonsBlockButtonText {
            flex: 1 !important;
            text-align: center !important;
            margin-left: clamp(-12px, -3vw, -16px) !important;
            display: block !important;
            width: 100% !important;
            font-size: clamp(0.85rem, 2.5vw, 0.95rem) !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
          }

          .cl-socialButtonsBlockButtonIcon {
            flex-shrink: 0 !important;
            margin-right: clamp(10px, 2.5vw, 12px) !important;
            width: clamp(18px, 4vw, 20px) !important;
            height: clamp(18px, 4vw, 20px) !important;
          }

          .cl-socialButtonsBlockButtonArrow {
            display: none !important;
          }

          @media (max-width: 768px) {
            .cl-card {
              padding: clamp(8px, 3vw, 16px) !important;
            }
            
            .cl-headerTitle {
              font-size: clamp(1.2rem, 5vw, 1.5rem) !important;
            }
            
            .cl-headerSubtitle {
              font-size: clamp(0.8rem, 3vw, 0.9rem) !important;
            }
            
            .cl-socialButtonsBlockButton {
              padding: 0 clamp(8px, 2vw, 12px) !important;
              height: clamp(38px, 8vw, 42px) !important;
              min-height: clamp(38px, 8vw, 42px) !important;
            }
            
            .cl-socialButtonsBlockButtonText {
              font-size: clamp(0.8rem, 3vw, 0.9rem) !important;
            }
          }

          @media (max-width: 480px) {
            .cl-card {
              border-radius: 10px !important;
            }
            
            .cl-headerTitle {
              font-size: 1.2rem !important;
              line-height: 1.3 !important;
            }
            
            .cl-socialButtonsBlockButtonText {
              font-size: 0.8rem !important;
              line-height: 1.2 !important;
            }
            
            .cl-formFieldInput {
              height: 40px !important;
              font-size: 0.9rem !important;
            }
            
            .cl-formButtonPrimary {
              height: 42px !important;
              font-size: 0.9rem !important;
            }
          }

          @media (max-width: 375px) {
            .cl-headerTitle {
              font-size: 1.1rem !important;
            }
            
            .cl-socialButtonsBlockButton {
              padding: 0 8px !important;
            }
            
            .cl-socialButtonsBlockButtonText {
              font-size: 0.75rem !important;
              margin-left: -8px !important;
            }
            
            .cl-socialButtonsBlockButtonIcon {
              margin-right: 8px !important;
              width: 16px !important;
              height: 16px !important;
            }
          }

          html {
            -webkit-text-size-adjust: 100%;
            -moz-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            text-size-adjust: 100%;
            overflow-x: hidden;
            width: 100%;
            max-width: 100vw;
          }

          body {
            overflow-x: hidden;
            max-width: 100vw;
            position: relative;
            width: 100%;
          }

          * {
            box-sizing: border-box;
            max-width: 100%;
          }

          #__next {
            overflow-x: hidden;
            width: 100%;
            max-width: 100vw;
          }
            
        `}</style>
      </div>
    </>
  );
}