import dynamic from 'next/dynamic';

const CrearTiendaClient = dynamic(
  () => import('../src/features/store/view/components/CrearTiendaClient'),
  { ssr: false }
);

export default function CrearTienda() {
  return <CrearTiendaClient />;
}
