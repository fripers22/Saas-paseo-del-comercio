import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';

const StorePage = dynamic(() => import('../../src/features/store/view/pages/StorePage'), {
  ssr: false
});

export default function Tienda() {
  const router = useRouter();
  const { storeId } = router.query;

  if (!storeId) {
    return null;
  }

  return <StorePage />;
}
