import { useRouter } from 'next/router';
import CategoryPage from '../../src/features/category/view/pages/CategoryPage';

export default function Category() {
  const router = useRouter();
  const { categoryId } = router.query;

  if (!categoryId) {
    return null; // O un loading spinner
  }

  return <CategoryPage />;
}
