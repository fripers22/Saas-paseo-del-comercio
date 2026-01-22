import { useRouter } from 'next/router';
import StorePage from '../../src/features/store/view/pages/StorePage';

export default function Tienda() {
  const router = useRouter();
  const { storeId } = router.query;

  if (!storeId) {
    return null;
  }

  return <StorePage />;
}
