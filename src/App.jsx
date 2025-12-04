import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './features/home/view/pages/HomePage';
import CategoryPage from './features/category/view/pages/CategoryPage';
import StorePage from './features/store/view/pages/StorePage';

function App() {
  return (
    <Router>
      <div style={{ margin: 0, padding: 0 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/category/:categoryId" element={<CategoryPage />} />
          <Route path="/store/:storeId" element={<StorePage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
