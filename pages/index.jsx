import dynamic from "next/dynamic";

// Cargar HomePage dinámicamente sin SSR para evitar problemas de hidratación
const HomePage = dynamic(
  () => import("../src/features/home/view/pages/HomePage"),
  {
    ssr: false,
  },
);

export default function Home() {
  return <HomePage />;
}
