import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "../src/shared/components/Header/Header";
import Footer from "../src/shared/components/Footer/Footer";

export default function Custom404() {
  const router = useRouter();
  const [currentPath, setCurrentPath] = useState("");

  useEffect(() => {
    setCurrentPath(router.asPath);
  }, [router.asPath]);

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
          {/* Icono de error */}
          <div
            style={{
              fontSize: "5rem",
              marginBottom: "1.5rem",
              color: "#ff6b6b",
            }}
          >
            🔍
          </div>

          {/* Título */}
          <h1
            style={{
              fontSize: "3rem",
              fontWeight: "bold",
              color: "#333",
              marginBottom: "1rem",
            }}
          >
            404 - Página no encontrada
          </h1>

          {/* Mensaje */}
          <p
            style={{
              fontSize: "1.2rem",
              color: "#666",
              marginBottom: "2.5rem",
              lineHeight: "1.6",
            }}
          >
            Lo sentimos, la página que estás buscando no existe o ha sido
            movida.
          </p>

          {/* Botones de acción */}
          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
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
              marginTop: "3rem",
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
              Si crees que esto es un error, por favor contacta al soporte.
            </p>
            <p style={{ color: "#888", fontSize: "0.9rem" }}>
              URL intentada:{" "}
              <code
                style={{
                  background: "#f5f5f5",
                  padding: "0.2rem 0.5rem",
                  borderRadius: "4px",
                  fontFamily: "monospace",
                }}
              >
                {currentPath}
              </code>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
