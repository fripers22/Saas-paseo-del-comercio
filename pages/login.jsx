import { SignIn, useUser } from "@clerk/nextjs";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default function Login() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace("/");
    }
  }, [isLoaded, isSignedIn, router]);

  if (!isLoaded) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundImage: 'url("/assets/ImagesBackgroundHome/difuminada2.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        zIndex: 9999,
        padding: "20px",
      }}
    >
      {/* Overlay oscuro */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.55)",
        }}
      />

      {/* Contenedor principal centrado */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: "420px",
          minWidth: "300px", // Ancho mínimo para evitar que se haga muy pequeño
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Contenedor con borde animado */}
        <div
          style={{
            position: "relative",
            width: "100%",
            padding: "2px",
            borderRadius: "16px",
            background:
              "linear-gradient(90deg, #8b5cf6, #ec4899, #22d3ee, #8b5cf6)",
            backgroundSize: "300% 300%",
            animation: "borderGlow 6s ease infinite",
            boxShadow: "0 20px 60px rgba(139, 92, 246, 0.3)",
          }}
        >
          {/* Card interna */}
          <div
            style={{
              borderRadius: "14px",
              overflow: "hidden",
              backgroundColor: "#0f172a",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "12px 0",
              }}
            >
              <SignIn
                routing="hash"
                signInForceRedirectUrl="/"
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
                    colorPrimary: "#8b5cf6",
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
                      maxWidth: "none",
                      padding: "clamp(12px, 4vw, 24px)", // Padding responsivo
                    },
                    header: {
                      textAlign: "center",
                    },
                    headerTitle: {
                      fontSize: "clamp(1.5rem, 4vw, 1.8rem)", // Tamaño de fuente responsivo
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
                      height: "clamp(42px, 10vw, 46px)", // Altura responsiva
                      minHeight: "clamp(42px, 10vw, 46px)",
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      padding: "0 clamp(12px, 3vw, 16px)", // Padding responsivo
                      "&:hover": {
                        borderColor: "#8b5cf6",
                        backgroundColor: "#0f172a",
                      },
                    },
                    socialButtonsBlockButtonText: {
                      fontSize: "clamp(0.85rem, 2.5vw, 0.95rem)", // Tamaño de fuente responsivo
                      fontWeight: "500",
                      color: "#e5e7eb",
                      flex: 1,
                      textAlign: "center",
                      marginLeft: "clamp(-12px, -3vw, -16px)", // Margen responsivo
                    },
                    socialButtonsBlockButtonArrow: {
                      display: "none",
                    },
                    socialButtonsBlockButtonIcon: {
                      width: "clamp(18px, 4vw, 20px)", // Tamaño de icono responsivo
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
                        borderColor: "#8b5cf6",
                        boxShadow: "0 0 0 3px rgba(139, 92, 246, 0.2)",
                      },
                    },
                    formFieldInputShowPasswordButton: {
                      color: "#9ca3af",
                      "&:hover": {
                        color: "#8b5cf6",
                      },
                    },
                    formButtonPrimary: {
                      backgroundColor: "#8b5cf6",
                      borderRadius: "10px",
                      fontWeight: "600",
                      height: "clamp(44px, 10vw, 48px)",
                      fontSize: "clamp(0.9rem, 2.5vw, 1rem)",
                      marginTop: "8px",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        backgroundColor: "#7c3aed",
                        transform: "translateY(-1px)",
                        boxShadow: "0 6px 20px rgba(139, 92, 246, 0.4)",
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
                      color: "#8b5cf6",
                      fontWeight: "600",
                      fontSize: "clamp(0.85rem, 2.5vw, 0.95rem)",
                      "&:hover": {
                        color: "#7c3aed",
                        textDecoration: "underline",
                      },
                    },
                    identityPreviewEditButton: {
                      color: "#8b5cf6",
                      "&:hover": {
                        backgroundColor: "rgba(139, 92, 246, 0.1)",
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
        <div
          style={{
            marginTop: "clamp(16px, 4vw, 24px)",
            textAlign: "center",
            color: "#9ca3af",
            fontSize: "clamp(0.8rem, 2vw, 0.9rem)",
            maxWidth: "380px",
            lineHeight: "1.5",
            padding: "0 15px",
          }}
        >
          <p>
            Ingresa con tu cuenta para acceder a todas las funcionalidades
          </p>
        </div>
      </div>

      <style jsx global>{`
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
        
        /* ESTILOS RESPONSIVOS */
        
        /* Contenedor principal responsivo */
        .cl-rootBox, .cl-card {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
        }
        
        /* Reset del contenedor de botones sociales */
        .cl-socialButtonsBlock {
          width: 100% !important;
          display: flex !important;
          flex-direction: column !important;
          gap: clamp(8px, 2vw, 12px) !important;
          margin-top: clamp(16px, 4vw, 20px) !important;
        }
        
        /* Asegurar que TODOS los botones tengan el mismo ancho */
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
        }
        
        /* Estilo específico para el texto de los botones */
        .cl-socialButtonsBlockButtonText {
          flex: 1 !important;
          text-align: center !important;
          margin-left: clamp(-12px, -3vw, -16px) !important;
          display: block !important;
          width: 100% !important;
          font-size: clamp(0.85rem, 2.5vw, 0.95rem) !important;
        }
        
        /* Asegurar que los iconos sean consistentes */
        .cl-socialButtonsBlockButtonIcon {
          flex-shrink: 0 !important;
          margin-right: clamp(10px, 2.5vw, 12px) !important;
          width: clamp(18px, 4vw, 20px) !important;
          height: clamp(18px, 4vw, 20px) !important;
        }
        
        /* Eliminar flechas completamente */
        .cl-socialButtonsBlockButtonArrow {
          display: none !important;
          visibility: hidden !important;
          width: 0 !important;
          height: 0 !important;
          opacity: 0 !important;
        }
        
        /* Forzar que el texto ocupe todo el ancho disponible */
        .cl-socialButtonsBlockButtonText span {
          display: block !important;
          width: 100% !important;
          text-align: center !important;
        }
        
        /* Solución alternativa: usar flex para distribuir espacio */
        .cl-socialButtonsBlockButton > div {
          display: flex !important;
          align-items: center !important;
          width: 100% !important;
          justify-content: flex-start !important;
        }
        
        /* Media queries para diferentes niveles de zoom y pantallas */
        @media (max-width: 400px) {
          .cl-headerTitle {
            font-size: 1.4rem !important;
          }
          
          .cl-socialButtonsBlockButtonText {
            font-size: 0.8rem !important;
          }
        }
        
        @media (max-width: 320px) {
          .cl-headerTitle {
            font-size: 1.2rem !important;
          }
          
          .cl-socialButtonsBlockButton {
            padding: 0 10px !important;
          }
          
          .cl-socialButtonsBlockButtonText {
            font-size: 0.75rem !important;
            margin-left: -10px !important;
          }
          
          .cl-socialButtonsBlockButtonIcon {
            margin-right: 8px !important;
            width: 16px !important;
            height: 16px !important;
          }
        }
        
        /* Para altos niveles de zoom (texto muy grande) */
        @media (min-resolution: 200dpi) {
          .cl-card {
            transform-origin: center center;
          }
        }
        
        /* Mejorar el escalado en pantallas muy pequeñas */
        html {
          -webkit-text-size-adjust: 100%;
          -moz-text-size-adjust: 100%;
          -ms-text-size-adjust: 100%;
          text-size-adjust: 100%;
        }
        
        /* Prevenir desbordamientos horizontales */
        body {
          overflow-x: hidden;
          max-width: 100vw;
        }
      `}</style>
    </div>
  );
}