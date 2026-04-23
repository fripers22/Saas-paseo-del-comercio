import dynamic from 'next/dynamic';

const CreateProductPage = dynamic(() => import('../src/features/store/view/pages/CreateProductPage').then(mod => ({ default: mod.CreateProductPage })), {
  ssr: false
});

export default function CrearProductoPage() {
  return <CreateProductPage />;
}