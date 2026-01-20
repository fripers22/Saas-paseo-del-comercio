/**
 * Pagination Component
 * 
 * Navigation controls for store grid pages
 * Estilo similar al paginado del dashboard
 */

export default function Pagination({
  currentPage,
  totalPages,
  onPreviousPage,
  onNextPage,
  onGoToPage
}) {
  if (totalPages <= 1) {
    return null;
  }

  const getPageNumbers = () => Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="pagination-container">
      {/* Previous Button */}
      <button
        className="pagination-btn pagination-btn-prev"
        onClick={onPreviousPage}
        disabled={currentPage === 1}
        aria-label="Página anterior"
      >
        Anterior
      </button>

      {/* Page Numbers */}
      {getPageNumbers().map((page) => (
        <button
          key={page}
          className={`pagination-btn${page === currentPage ? ' active' : ''}`}
          onClick={() => onGoToPage(page)}
          aria-label={`Ir a página ${page}`}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </button>
      ))}

      {/* Next Button */}
      <button
        className="pagination-btn pagination-btn-next"
        onClick={onNextPage}
        disabled={currentPage === totalPages}
        aria-label="Siguiente página"
      >
        Siguiente
      </button>
    </div>
  );
}
