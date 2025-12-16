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
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
        }}
      />

      {/* Contenedor con borde animado */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          padding: "2px",
          borderRadius: "12px",
          background: "linear-gradient(45deg, #ff0000, #ff7300, #fffb00, #48ff00, #00ffd5, #002bff, #7a00ff, #ff00c8, #ff0000)",
          backgroundSize: "400%",
          animation: "animate-border 3s linear infinite",
        }}
      >
        {/* Contenido interno */}
        <div
          style={{
            borderRadius: "10px",
            overflow: "hidden",
            backgroundColor: "#1a1a2e",
          }}
        >
          <SignIn routing="hash" />
        </div>
      </div>

      {/* Estilos de animación en línea */}
      <style jsx>{`
        @keyframes animate-border {
          0% {
            background-position: 0 0;
          }
          50% {
            background-position: 400% 0;
          }
          100% {
            background-position: 0 0;
          }
        }
      `}</style>
    </div>
  );
}