import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "../src/shared/components/Header/Header";
import Footer from "../src/shared/components/Footer/Footer";

/**
 * Página de error personalizada para Next.js Pages Router
 * Documentación: https://nextjs.org/docs/advanced-features/custom-error-page
 *
 * @param {Object} props - Propiedades del componente
 * @param {number} props.statusCode - Código de estado HTTP
 * @param {string} props.message - Mensaje de error (opcional)
 * @param {Error} props.err - Objeto de error (opcional, solo en desarrollo)
 * @returns {JSX.Element} Componente de error
 */
function ErrorPage({ statusCode = 500, message = null, err = null }) {
  const router = useRouter();
  const [currentPath, setCurrentPath] = useState("");

  useEffect(() => {
    setCurrentPath(router.asPath);
  }, [router.asPath]);

  // Mensajes personalizados según el código de estado
  const getErrorTitle = () => {
    switch (statusCode) {
      case 400:
        return "Solicitud incorrecta";
      case 401:
        return "No autorizado";
      case 403:
        return "Prohibido";
      case 404:
        return "Página no encontrada";
      case 405:
        return "Método no permitido";
      case 408:
        return "Tiempo de espera agotado";
      case 500:
        return "Error interno del servidor";
      case 502:
        return "Bad Gateway";
      case 503:
        return "Servicio no disponible";
      case 504:
        return "Gateway Timeout";
      default:
        return "Ha ocurrido un error";
    }
  };

  const getErrorMessage = () => {
    if (message) return message;

    switch (statusCode) {
      case 400:
        return "La solicitud no pudo ser procesada por el servidor.";
      case 401:
        return "Debes iniciar sesión para acceder a esta página.";
      case 403:
        return "No tienes permiso para acceder a esta página.";
      case 404:
        return `La página "${currentPath}" no existe o ha sido movida.`;
      case 405:
        return "El método de solicitud no está permitido para este recurso.";
      case 408:
        return "El servidor ha tardado demasiado en responder.";
      case 500:
        return "Ha ocurrido un error interno en el servidor.";
      case 502:
        return "El servidor recibió una respuesta inválida.";
      case 503:
        return "El servicio no está disponible temporalmente.";
      case 504:
        return "El servidor no pudo obtener una respuesta a tiempo.";
      default:
        return "Ha ocurrido un error inesperado.";
    }
  };

  const getErrorColor = () => {
    if (statusCode >= 500) return "#d32f2f"; // Rojo para errores del servidor
    if (statusCode >= 400) return "#f57c00"; // Naranja para errores del cliente
    return "#1976d2"; // Azul para otros errores
  };

  const getErrorIcon = () => {
    switch (statusCode) {
      case 404:
        return "🔍";
      case 403:
        return "🚫";
      case 401:
        return "🔐";
      case 500:
        return "💥";
      case 503:
        return "🛠️";
      default:
        return "❌";
    }
  };

  return (
    <>
      <Header />
      <div
        style={{
          minHeight: "calc(100vh - 200px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          textAlign: "center",
          background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        }}
      >
        <div
          style={{
            maxWidth: "600px",
            width: "100%",
            background: "white",
            borderRadius: "20px",
            padding: "3rem 2rem",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
          }}
        >
          {/* Icono y código de error */}
          <div
            style={{
              fontSize: "5rem",
              marginBottom: "1rem",
              color: getErrorColor(),
            }}
          >
            {getErrorIcon()}
          </div>

          <div
            style={{
              fontSize: "6rem",
              fontWeight: "bold",
              color: getErrorColor(),
              marginBottom: "0.5rem",
              lineHeight: "1",
            }}
          >
            {statusCode}
          </div>

          {/* Título del error */}
          <h1
            style={{
              fontSize: "2.2rem",
              fontWeight: "bold",
              color: "#333",
              marginBottom: "1.5rem",
            }}
          >
            {getErrorTitle()}
          </h1>

          {/* Mensaje del error */}
          <p
            style={{
              fontSize: "1.2rem",
              color: "#666",
              marginBottom: "2.5rem",
              lineHeight: "1.6",
            }}
          >
            {getErrorMessage()}
          </p>

          {/* Mostrar detalles del error solo en desarrollo */}
          {process.env.NODE_ENV === "development" && err && (
            <div
              style={{
                marginBottom: "2rem",
                padding: "1rem",
                background: "#f5f5f5",
                borderRadius: "8px",
                textAlign: "left",
                maxWidth: "100%",
                overflow: "auto",
              }}
            >
              <h3 style={{ marginBottom: "0.5rem", color: "#d32f2f" }}>
                Detalles del error (solo desarrollo):
              </h3>
              <pre
                style={{
                  fontSize: "0.9rem",
                  color: "#666",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  margin: 0,
                }}
              >
                {err.message && `Mensaje: ${err.message}\n\n`}
                {err.stack && `Stack trace:\n${err.stack}`}
              </pre>
            </div>
          )}

          {/* Botones de acción */}
          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
              marginBottom: "2rem",
            }}
          >
            <button
              onClick={() => router.back()}
              style={{
                padding: "0.8rem 2rem",
                fontSize: "1rem",
                fontWeight: "600",
                color: "#fff",
                background: "#4a90e2",
                border: "none",
                borderRadius: "50px",
                cursor: "pointer",
                transition: "all 0.3s ease",
                boxShadow: "0 4px 15px rgba(74, 144, 226, 0.3)",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "#357abd";
                e.target.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "#4a90e2";
                e.target.style.transform = "translateY(0)";
              }}
            >
              ← Volver atrás
            </button>

            <Link href="/" passHref>
              <button
                style={{
                  padding: "0.8rem 2rem",
                  fontSize: "1rem",
                  fontWeight: "600",
                  color: "#fff",
                  background: "#50c878",
                  border: "none",
                  borderRadius: "50px",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  boxShadow: "0 4px 15px rgba(80, 200, 120, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#3da765";
                  e.target.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#50c878";
                  e.target.style.transform = "translateY(0)";
                }}
              >
                🏠 Ir al inicio
              </button>
            </Link>

            <Link href="/filtros" passHref>
              <button
                style={{
                  padding: "0.8rem 2rem",
                  fontSize: "1rem",
                  fontWeight: "600",
                  color: "#fff",
                  background: "#ffa500",
                  border: "none",
                  borderRadius: "50px",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  boxShadow: "0 4px 15px rgba(255, 165, 0, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#e69500";
                  e.target.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#ffa500";
                  e.target.style.transform = "translateY(0)";
                }}
              >
                🔍 Explorar tiendas
              </button>
            </Link>
          </div>

          {/* Información adicional */}
          <div
            style={{
              marginTop: "2rem",
              paddingTop: "2rem",
              borderTop: "1px solid #eee",
            }}
          >
            <p
              style={{
                color: "#888",
                fontSize: "0.9rem",
                marginBottom: "0.5rem",
              }}
            >
              Si crees que esto es un error, por favor contacta al soporte
              técnico.
            </p>
            <p style={{ color: "#888", fontSize: "0.9rem" }}>
              URL:{" "}
              <code
                style={{
                  background: "#f5f5f5",
                  padding: "0.2rem 0.5rem",
                  borderRadius: "4px",
                  fontFamily: "monospace",
                  wordBreak: "break-all",
                }}
              >
                {currentPath}
              </code>
            </p>
            <p
              style={{ color: "#888", fontSize: "0.9rem", marginTop: "0.5rem" }}
            >
              Código de error:{" "}
              <strong style={{ color: getErrorColor() }}>{statusCode}</strong>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

// Esta función se llama en el servidor para inicializar las props
ErrorPage.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;

  // Si hay un error con mensaje, pasarlo como prop
  let message = null;
  if (err && err.message) {
    message = err.message;
  }

  return {
    statusCode,
    message,
    err: process.env.NODE_ENV === "development" ? err : null,
  };
};

export default ErrorPage;
