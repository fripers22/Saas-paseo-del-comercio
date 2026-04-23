import dynamic from "next/dynamic";

// Cargar componente client dinámicamente sin SSR
const HomeClient = dynamic(
  () => import("../src/features/home/view/components/HomeClient"),
  { ssr: false }
);

export default function Home() {
  return <HomeClient />;
}
