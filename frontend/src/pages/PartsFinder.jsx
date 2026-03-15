import categories from "../assets/Categories";
import { useSearchParams, useParams } from "react-router-dom";
import brandData from "../assets/brandsData";
import ProductCard from "../components/ProductCard";
import { FiSearch, FiX } from "react-icons/fi";
import { useState, useEffect, useCallback } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import LazyImage from "../components/LazyImage";
import { ThreeDot } from "react-loading-indicators";

const PartsFinder = () => {
  const { brandName } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL params
  const initialBrand = brandName || searchParams.get("brand") || "";
  const initialCategory = searchParams.get("category") || "";
  const initialQuery = searchParams.get("q") || "";
  const initialModel = searchParams.get("model") || "";
  const initialYear = searchParams.get("year") || "";

  // local state
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [selectedModel, setSelectedModel] = useState(initialModel);
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [availableModels, setAvailableModels] = useState([]);
  const [categoryParam, setCategoryParam] = useState(initialCategory);
  const [searchValue, setSearchValue] = useState(initialQuery);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const limit = 12;

  // Year options
  const currentYear = new Date().getFullYear();
  const yearOptions = [];
  for (let y = currentYear; y >= 1990; y--) yearOptions.push(y);

  // Cascading: brand → models, reset model/year
  useEffect(() => {
    if (!selectedBrand) {
      setAvailableModels([]);
      setSelectedModel("");
      setSelectedYear("");
      return;
    }
    const brand = brandData.find((b) => b.name === selectedBrand);
    const models = brand?.models || [];
    setAvailableModels(models);
    if (!models.includes(selectedModel)) {
      setSelectedModel("");
      setSelectedYear("");
    }
  }, [selectedBrand, selectedModel]);

  // Clear year when model is cleared
  useEffect(() => {
    if (!selectedModel) setSelectedYear("");
  }, [selectedModel]);

  // Reset page on filter changes
  useEffect(() => {
    setPage(1);
  }, [brandName, selectedBrand, selectedModel, selectedYear, categoryParam, searchValue]);

  // Sync brand from path param
  useEffect(() => {
    if (!brandName) return;
    setSelectedBrand(brandName);
  }, [brandName]);

  // Build & sync URL params
  const syncSearchParams = useCallback(
    (overrides = {}) => {
      const nextBrand = overrides.selectedBrand ?? selectedBrand;
      const nextModel = overrides.selectedModel ?? selectedModel;
      const nextYear = overrides.selectedYear ?? selectedYear;
      const nextCategory = overrides.categoryParam ?? categoryParam;
      const nextSearchValue = overrides.searchValue ?? searchValue;
      const params = {};
      if (!brandName && nextBrand) params.brand = nextBrand;
      if (nextModel) params.model = nextModel;
      if (nextYear) params.year = nextYear;
      if (nextCategory) params.category = nextCategory;
      if (nextSearchValue) params.q = nextSearchValue;
      setSearchParams(params, { replace: true });
    },
    [brandName, categoryParam, searchValue, selectedBrand, selectedModel, selectedYear, setSearchParams]
  );

  useEffect(() => {
    syncSearchParams();
  }, [syncSearchParams]);

  // Fetch products
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await API.get("/products", {
          params: {
            brand: brandName || selectedBrand || undefined,
            q: searchValue || undefined,
            category: categoryParam || undefined,
            model: selectedModel || undefined,
            year: selectedYear || undefined,
            page,
            limit,
          },
          signal: controller.signal,
        });
        setProducts(Array.isArray(res.data.products) ? res.data.products : []);
        setPages(res.data.pages || 1);
      } catch (err) {
        if (err?.code === "ERR_CANCELED" || err?.name === "CanceledError" || err?.name === "AbortError") return;
        console.error("Error fetching products:", err);
        setError(err.response?.data?.message || err.message || "Failed to fetch products");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => controller.abort();
  }, [brandName, selectedBrand, selectedModel, selectedYear, searchValue, categoryParam, page]);

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(pages, p + 1));

  const updateFilter = (category) => setCategoryParam(category);

  const handleSearch = () => {
    const normalizedSearch = searchValue.trim();
    setSearchValue(normalizedSearch);
    syncSearchParams({ searchValue: normalizedSearch });
  };

  const handleClear = () => {
    setSearchValue("");
    syncSearchParams({ searchValue: "" });
  };

  const handleBuyNow = (product) => {
    navigate("/checkout", { state: { product: product } });
  };

  return (
    <div className="overflow-auto bg-gray-900 min-h-screen">
      <div className="container mx-auto mt-25 px-4">

        {/* ═══════ Desktop Filter Bar ═══════ */}
        <div className="hidden md:flex items-center gap-3 mb-6 w-full bg-gray-700/10 px-4 py-3 rounded-2xl">
          {/* Brand */}
          <select
            value={selectedBrand}
            onChange={(e) => {
              const b = e.target.value;
              setSelectedBrand(b);
              if (brandName) {
                if (b) navigate(`/brands/${encodeURIComponent(b)}`);
                else navigate("/parts");
              }
            }}
            className="flex-1 bg-gray-800 text-white text-base md:text-[16px] px-4 py-2.5 rounded-[8px] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none cursor-pointer"
          >
            <option value="">Select Brand</option>
            {brandData.map((b) => (
              <option key={b.id} value={b.name}>{b.name}</option>
            ))}
          </select>

          {/* Model */}
          <select
            disabled={!selectedBrand}
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="flex-1 bg-gray-800 text-white text-base md:text-[16px] px-4 py-2.5 rounded-[8px] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{selectedBrand ? "Select Model" : "Select Brand First"}</option>
            {availableModels.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          {/* Year */}
          <select
            disabled={!selectedModel}
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="flex-1 bg-gray-800 text-white text-base md:text-[16px] px-4 py-2.5 rounded-[8px] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{selectedModel ? "Model Year" : "Select Model First"}</option>
            {yearOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          {/* Search */}
          <div className="flex-[2] relative">
            <input
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
              className="w-full bg-gray-800 text-white text-base md:text-[16px] placeholder-gray-400 pl-4 pr-24 py-2.5 rounded-[8px] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-600"
              placeholder="Search parts, brands, models, or years"
            />
            <div className="absolute inset-y-0 right-1 flex items-center">
              <button
                type="button"
                onClick={handleSearch}
                className="bg-[#E71D36] hover:bg-red-700 text-white font-semibold rounded-[6px] px-5 py-1.5 text-sm"
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* ═══════ Mobile: Search & Filters button ═══════ */}
        <div className="md:hidden mb-4">
          <button
            type="button"
            onClick={() => setShowSearchModal(true)}
            className="w-full text-left text-sm text-gray-300 bg-gray-800/50 px-3 py-2 rounded flex items-center gap-2"
          >
            <FiSearch className="w-4 h-4" />
            <span>Search & Filters</span>
          </button>
        </div>

        {/* ═══════ Mobile: Search & Filters Modal ═══════ */}
        {showSearchModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/60"
              aria-hidden="true"
              onClick={() => setShowSearchModal(false)}
            ></div>
            <div
              role="dialog"
              aria-modal="true"
              className="relative w-11/12 max-w-md mx-auto bg-gray-900 rounded shadow-lg p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white text-lg font-semibold">
                  Search parts & filters
                </h3>
                <button
                  onClick={() => setShowSearchModal(false)}
                  aria-label="Close search modal"
                  className="text-gray-300 hover:text-white"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Brand */}
                <div>
                  <label htmlFor="mobile-brand" className="sr-only">Brand</label>
                  <select
                    id="mobile-brand"
                    value={selectedBrand}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedBrand(val);
                      if (brandName) {
                        if (val) navigate(`/brands/${encodeURIComponent(val)}`);
                        else navigate("/parts");
                      }
                    }}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700"
                  >
                    <option value="">All Brands</option>
                    {brandData.map((b) => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>

                {/* Model */}
                <div>
                  <label htmlFor="mobile-model" className="sr-only">Model</label>
                  <select
                    id="mobile-model"
                    disabled={!selectedBrand}
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 disabled:opacity-50"
                  >
                    <option value="">{selectedBrand ? "Select Model" : "Select Brand First"}</option>
                    {availableModels.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                {/* Year */}
                <div>
                  <label htmlFor="mobile-year" className="sr-only">Year</label>
                  <select
                    id="mobile-year"
                    disabled={!selectedModel}
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 disabled:opacity-50"
                  >
                    <option value="">{selectedModel ? "Model Year" : "Select Model First"}</option>
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>

                {/* Search */}
                <div>
                  <label htmlFor="mobile-search" className="sr-only">Search</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      <FiSearch className="w-4 h-4" />
                    </span>
                    <input
                      id="mobile-search"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleSearch();
                          setShowSearchModal(false);
                        }
                      }}
                      className="w-full pl-10 pr-3 py-2 rounded bg-gray-800 text-white border border-gray-700"
                      placeholder="Search by parts, brand, or part number"
                    />
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <h4 className="text-white font-medium mb-2">Categories</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => {
                          updateFilter(c.name);
                          setShowSearchModal(false);
                        }}
                        className={`flex items-center gap-2 text-sm p-2 rounded text-left ${
                          categoryParam === c.name
                            ? "border-l-3 border-blue-300 bg-linear-to-r from-blue-700/30 to-blue-700/10 text-white"
                            : "bg-gray-800 text-gray-200 hover:bg-gray-700"
                        }`}
                      >
                        <img src={c.image} alt="" className="h-5 w-5 object-contain" />
                        <span className="truncate">{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleClear()}
                    className="flex-1 bg-gray-700 text-white py-2 rounded"
                  >
                    Clear
                  </button>
                  <button
                    onClick={() => {
                      handleSearch();
                      setShowSearchModal(false);
                    }}
                    className="flex-1 bg-[#E71D36] hover:bg-red-700 text-white py-2 rounded"
                  >
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══════ Main Content ═══════ */}
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 items-start mb-30 md:h-screen">
          {/* Products */}
          <div className="col-span-3 order-2 md:order-2 lg:order-2">
            <div>
              <div className="p-4 rounded-md shadow-md">
                {error && (
                  <p className="text-red-400 text-center mb-2">{error}</p>
                )}
                {loading ? (
                  <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div
                      className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                      aria-hidden="true"
                    />
                    <div
                      role="status"
                      aria-live="polite"
                      className="relative z-10 w-full max-w-sm mx-4 bg-gray-800/95 text-white p-6 rounded-lg shadow-lg flex flex-col items-center gap-3"
                    >
                      <ThreeDot color="#f59e0b" size="48px" />
                      <h3 className="text-lg font-semibold">
                        Loading your auto experience…
                      </h3>
                      <p className="text-sm text-gray-300 text-center">
                        This may take a moment.
                      </p>
                    </div>
                  </div>
                ) : products.length === 0 ? (
                  <p className="text-gray-300 text-center">
                    No products found. Please adjust your search or filters.
                  </p>
                ) : (
                  <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {products.map((product) => (
                      <ProductCard
                        key={product._id || product.id}
                        product={product}
                        onBuy={() => handleBuyNow(product)}
                      />
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                onClick={goPrev}
                disabled={page <= 1}
                className="px-3 py-1 rounded bg-gray-500 disabled:opacity-50"
              >
                Prev
              </button>
              <span className="text-gray-300">
                Page {page} of {pages}
              </span>
              <button
                onClick={goNext}
                disabled={page >= pages}
                className="px-3 py-1 rounded bg-gray-500 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

          {/* Category Sidebar */}
          <aside className="sidebar hidden md:block col-span-1 order-1 md:order-1 lg:order-1 bg-gray-700/15 shadow-md mb-20 md:sticky md:top-20 md:h-[calc(100vh-6rem)] md:rounded-md">
            <h2 className="sidebar-title sticky top-0 z-20 text-white text-[20px] font-bold p-4 bg-gray-800 select-none md:rounded-t">
              Select Your Part Category
            </h2>
            <ul className="sidebar-list overflow-auto md:overflow-auto md:max-h-[calc(100vh-6rem-56px)] space-y-1 p-2 text-white scrollbar scrollbar-thin scrollbar-thumb-gray-500 scrollbar-thumb-rounded scrollbar-track-transparent">
              {categories.map((category) => {
                const active = categoryParam === category.name;
                return (
                  <li
                    key={category.name}
                    className={`flex items-center gap-3 p-2 rounded cursor-pointer text-[16px] md:text-[18px] font-semibold ${
                      active
                        ? "border-l-3 border-blue-700 bg-linear-to-r from-blue-700/30 to-blue-700/10 text-white"
                        : "hover:bg-gray-700"
                    }`}
                    onClick={() => updateFilter(category.name)}
                  >
                    <LazyImage
                      src={category.image}
                      alt={category.name}
                      sizes="24px"
                      className="h-6 w-6 object-contain"
                    />
                    <span className="truncate">{category.name}</span>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default PartsFinder;
