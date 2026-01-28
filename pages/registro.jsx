import dynamic from "next/dynamic";

// Cargar RegisterPage solo en el cliente para evitar problemas de SSR
const RegisterPage = dynamic(
  () => import("../src/features/auth/view/pages/RegisterPage"),
  {
    ssr: false,
  },
);

export default function Registro() {
  return <RegisterPage />;
}
