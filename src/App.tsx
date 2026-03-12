import { useState, useCallback, useEffect } from "react";
import axios from "axios";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import debounce from "lodash.debounce";

interface Product {
  id: string;
  name: string;
  price: number;
  msrp?: number;
  thumbnailImageUrl: string;
}

interface PaginationData {
  currentPage: number;
  totalPages: number;
}

const SITE_ID = "scmq7n";
const API_BASE_URL = "https://api.searchspring.net/api/search/search.json";

const App = () => {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchProducts = useCallback(
    async (searchQuery: string, page: number = 1) => {
      setLoading(true);
      try {
        const response = await axios.get(API_BASE_URL, {
          params: {
            siteId: SITE_ID,
            q: searchQuery,
            resultsFormat: "native",
            page,
          },
        });

        const { results, pagination } = response.data;

        setProducts(results || []);
        setPagination(pagination || null);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const debouncedFetch = useCallback(
    debounce((q: string, page: number) => fetchProducts(q, page), 500),
    [fetchProducts],
  );

  useEffect(() => {
    fetchProducts("", 1);

    return () => {
      debouncedFetch.cancel();
    };
  }, [fetchProducts, debouncedFetch]);

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    debouncedFetch(value, 1);
  };

  const handleSearch = () => {
    debouncedFetch.cancel();
    fetchProducts(query, 1);
  };

  const handlePageChange = (newPage: number) => {
    fetchProducts(query, newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderPagination = () => {
    if (!pagination || pagination.totalPages === 1) return null;

    const { currentPage, totalPages } = pagination;
    const pages = [];

    for (
      let i = Math.max(1, currentPage - 2);
      i <= Math.min(totalPages, currentPage + 2);
      i++
    )
      pages.push(i);

    return (
      <div className="custom-pagination">
        <button
          className="page-btn nav-btn"
          disabled={currentPage === 1}
          onClick={() => handlePageChange(currentPage - 1)}
        >
          <ChevronLeft size={18} className="me-1" /> Previous
        </button>

        {currentPage > 3 && <span className="text-muted mx-1">...</span>}

        {pages.map((p) => (
          <button
            key={p}
            className={`page-btn ${p === currentPage ? "active" : ""}`}
            onClick={() => handlePageChange(p)}
          >
            {p}
          </button>
        ))}

        {currentPage < totalPages - 2 && (
          <span className="text-muted mx-1">...</span>
        )}

        <button
          className="page-btn nav-btn"
          disabled={currentPage === totalPages}
          onClick={() => handlePageChange(currentPage + 1)}
        >
          Next <ChevronRight size={18} className="ms-1" />
        </button>
      </div>
    );
  };

  return (
    <div className="pb-5">
      <nav className="search-nav mb-5">
        <div className="container">
          <div className="search-container">
            <h5
              className="text-center mb-4 fw-bold text-gradient"
              style={{ color: "var(--primary)" }}
            >
              Product App
            </h5>
            <div className="input-group search-input-group">
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search products..."
                value={query}
                onChange={handleSearchInput}
              />
              <button
                className="btn btn-primary search-button"
                onClick={handleSearch}
              >
                <Search size={24} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container">
        {products.length > 0 && (
          <div className="pagination-wrapper pt-0 pb-4">
            {renderPagination()}
          </div>
        )}

        {loading ? (
          <div className="d-flex justify-content-center align-items-center py-5">
            <div className="spinner-border loading-spinner" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="row g-4">
              {products.map((product) => {
                const price = +product.price;
                const msrp = product?.msrp ? +product.msrp : null;
                return (
                  <div key={product.id} className="col-12 col-md-4 col-lg-3">
                    <div className="product-card">
                      <div className="product-image-wrapper">
                        <img
                          src={product.thumbnailImageUrl}
                          alt={product.name}
                          className="product-image"
                        />
                      </div>
                      <div className="product-info">
                        <h3 className="product-name">{product.name}</h3>
                        <div className="price-container">
                          <span className="current-price">
                            ${price.toFixed(2)}
                          </span>
                          {msrp && msrp > price && (
                            <span className="msrp-price">
                              ${msrp.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="pagination-wrapper mt-4">{renderPagination()}</div>
          </>
        ) : (
          <div className="empty-state">
            <h3>No product found</h3>
            <p>Try checking your spelling or using more general terms</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
