import categories from "../assets/Categories";
import { useSearchParams, useParams } from "react-router-dom";
import brandData from "../assets/brandsData";
import { FiSearch, FiX } from "react-icons/fi";
import { useState, useEffect } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import LazyImage from "../components/LazyImage";
import { ThreeDot } from "react-loading-indicators";

const PartsFinder = () => {
  const { brandName } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  // URL params - prefer path param first, then query param
  const initialBrand = brandName || searchParams.get("brand") || "Toyota";
  const initialCategory = searchParams.get("category") || "";
  const initialQuery = searchParams.get("q") || "";

  // local state
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [brandOpen, setBrandOpen] = useState(false);
  const [categoryParam, setCategoryParam] = useState(initialCategory);
  const [searchValue, setSearchValue] = useState(initialQuery);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const limit = 12; // items per page

  useEffect(() => {
    setPage(1);
  }, [brandName, selectedBrand, categoryParam, searchValue]);

  useEffect(() => {
    if (!brandName) return;
    setSelectedBrand(brandName);
    const params = {};
    if (categoryParam) params.category = categoryParam;
    if (searchValue) params.q = searchValue;
    setSearchParams(params, { replace: true });
  }, [brandName, categoryParam, searchValue, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      const apiBrand = brandName || selectedBrand;
      if (!apiBrand) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const res = await API.get(`/brands/${encodeURIComponent(apiBrand)}`, {
          params: {
            q: searchValue || undefined,
            category: categoryParam || undefined,
            page,
            limit,
          },
          signal: controller.signal,
        });

        // backend returns { products, total, page, pages }
        setProducts(Array.isArray(res.data.products) ? res.data.products : []);
        setPages(res.data.pages || 1);
      } catch (err) {
        if (
          err?.code === "ERR_CANCELED" ||
          err?.name === "CanceledError" ||
          err?.name === "AbortError"
        ) {
          return;
        }
        console.error("Error fetching products:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to fetch products"
        );
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, [brandName, selectedBrand, searchValue, categoryParam, page]);

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(pages, p + 1));

  const updateFilter = (category) => {
    setCategoryParam(category);
    const params = {};
    // only write brand query param when we are NOT using path param
    if (!brandName && selectedBrand) params.brand = selectedBrand;
    if (category) params.category = category;
    if (searchValue) params.q = searchValue;
    setSearchParams(params);
  };

  const handleBrandChange = (eOrValue) => {
    const b = typeof eOrValue === "string" ? eOrValue : eOrValue.target.value;
    setSelectedBrand(b);
    setBrandOpen(false);
    // If currently on /brands/:brandName, push a navigation to the new brand path
    if (brandName) {
      if (b) {
        navigate(`/brands/${encodeURIComponent(b)}`);
      } else {
        // Switched to All Brands: go to /parts and preserve filters
        const sp = new URLSearchParams();
        if (categoryParam) sp.set("category", categoryParam);
        if (searchValue) sp.set("q", searchValue);
        navigate({ pathname: "/parts", search: sp.toString() });
      }
      return;
    }

    // On /parts: update query params
    const params = {};
    if (b) params.brand = b;
    if (categoryParam) params.category = categoryParam;
    if (searchValue) params.q = searchValue;
    setSearchParams(params);
  };

  const handleSearch = () => {
    const params = {};
    if (!brandName && selectedBrand) params.brand = selectedBrand;
    if (categoryParam) params.category = categoryParam;
    if (searchValue) params.q = searchValue;
    setSearchParams(params);
  };

  const handleClear = () => {
    setSearchValue("");
    const params = {};
    if (!brandName && selectedBrand) params.brand = selectedBrand;
    if (categoryParam) params.category = categoryParam;
    setSearchParams(params);
  };

  const handleBuyNow = (product) => {
    // Redirect to a checkout page or open a payment modal
    navigate("/checkout", { state: { product: product } });
  };

  return (
    <div className="overflow-auto bg-gray-900 min-h-screen">
      {/* container */}
      <div className="container mx-auto mt-25 px-4 ">
        {/* Search Bar - mobile friendly */}
        <div className="mb-6 w-full">
          <div className="flex flex-col md:flex-row md:items-center md:gap-4">
            <div className="w-full md:w-1/4">
              <label htmlFor="brand" className="sr-only">
                Filter by brand
              </label>
              <div className="hidden md:block w-full">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setBrandOpen((o) => !o)}
                    className="w-full bg-gray-800 text-white text-base md:text-[18px] placeholder-gray-400 px-4 py-2 rounded-[8px] border border-blue-700 focus:outline-none focus:ring-2 focus:ring-red-600 flex items-center justify-between"
                    aria-haspopup="listbox"
                    aria-expanded={brandOpen}
                  >
                    <span className="truncate text-left">
                      {selectedBrand || "Select Brand"}
                    </span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-gray-300 ml-2"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  {brandOpen && (
                    <ul
                      role="listbox"
                      className="absolute mt-1 left-0 right-0 z-50 max-h-60 overflow-auto bg-gray-800 rounded-md border border-gray-700 p-1 text-white sidebar-list"
                    >
                      <li
                        role="option"
                        onClick={() => handleBrandChange("")}
                        className="px-3 py-2 rounded cursor-pointer hover:bg-gray-700"
                      >
                        All Brands
                      </li>
                      {brandData.map((brand) => (
                        <li
                          key={brand.id}
                          role="option"
                          onClick={() => handleBrandChange(brand.name)}
                          className="px-3 py-2 rounded cursor-pointer hover:bg-gray-700"
                        >
                          {brand.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              {/* Mobile: open search & filters modal */}
              <button
                type="button"
                onClick={() => setShowSearchModal(true)}
                className="mt-3 md:mt-0 md:hidden w-full text-left text-sm text-gray-300 bg-gray-800/50 px-3 py-2 rounded flex items-center gap-2"
              >
                <FiSearch className="w-4 h-4" />
                <span>Search & Filters</span>
              </button>
            </div>

            <div className="hidden md:flex-1 md:block w-full">
              <label htmlFor="parts-search" className="sr-only">
                Search parts
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">
                  <FiSearch className="w-5 h-5" />
                </span>
                <input
                  id="parts-search"
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSearch();
                    }
                  }}
                  className="w-full bg-gray-800 text-white text-base md:text-[18px] placeholder-gray-400 pl-11 pr-24 py-2 rounded-[8px] border border-blue-700 focus:outline-none focus:ring-2 focus:ring-red-600"
                  placeholder="Search by parts name"
                />
                <div className="absolute inset-y-0 right-3 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="clear search"
                    onClick={handleClear}
                    className={`text-gray-400 hover:text-white ${
                      searchValue ? "" : "opacity-50 cursor-not-allowed"
                    } hidden md:inline-flex`}
                  >
                    <FiX
                      className={`w-5 h-5 ${!searchValue ? "" : "hidden"}`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="bg-red-600 hover:bg-red-700 text-white rounded px-3 py-1 text-sm md:text-base"
                  >
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile: Search & Filters modal (opens when search icon clicked) */}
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
                <div>
                  <label htmlFor="mobile-brand" className="sr-only">
                    Brand
                  </label>
                  <select
                    id="mobile-brand"
                    value={selectedBrand}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedBrand(val);
                      // If on /brands/:brandName, navigate to the new brand path (or /parts for All Brands)
                      if (brandName) {
                        if (val) {
                          navigate(`/brands/${encodeURIComponent(val)}`);
                        } else {
                          const sp = new URLSearchParams();
                          if (categoryParam) sp.set("category", categoryParam);
                          if (searchValue) sp.set("q", searchValue);
                          navigate({
                            pathname: "/parts",
                            search: sp.toString(),
                          });
                        }
                        return;
                      }
                      // On /parts, update query params
                      const p = {};
                      if (val) p.brand = val;
                      if (categoryParam) p.category = categoryParam;
                      if (searchValue) p.q = searchValue;
                      setSearchParams(p);
                    }}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700"
                  >
                    <option value="">All Brands</option>
                    {brandData.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="mobile-search" className="sr-only">
                    Search
                  </label>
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
                        <img
                          src={c.image}
                          alt=""
                          className="h-5 w-5 object-contain"
                        />
                        <span className="truncate">{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      handleClear();
                    }}
                    className="flex-1 bg-gray-700 text-white py-2 rounded"
                  >
                    Clear
                  </button>
                  <button
                    onClick={() => {
                      handleSearch();
                      setShowSearchModal(false);
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded"
                  >
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 items-start mb-30 md:h-screen ">
          <div className="col-span-3 order-2 md:order-2 lg:order-2">
            <div>
              <div className="p-4 rounded-md shadow-md">
                {error && (
                  <p className="text-red-400 text-center mb-2">{error}</p>
                )}
                {!selectedBrand ? (
                  <p className="text-gray-300 text-center">
                    Select a brand to view products.
                  </p>
                ) : loading ? (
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
                      {" "}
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
                  <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 ">
                    {products.map((product) => (
                      <li
                        key={product._id || product.id}
                        className="border-b backdrop-blur-2xl bg-white/5 py-2 px-3 rounded flex flex-col items-start text-center gap-1 hover:shadow-lg hover:bg-gray-600 transition duration-200 cursor-pointer select-none"
                      >
                        <LazyImage
                          src={product.images[0]}
                          alt={product.name || "product image"}
                          sizes="(max-width: 1024px) 50vw, 25vw"
                          className="w-full h-auto md:h-40 m-auto rounded-2xl bg-white/80 backdrop-blur-3xl"
                        />
                        <h3 className="text-lg font-semibold text-white">
                          {product.name}
                        </h3>
                        <span className="text-gray-300">
                          {product.brand.name + " " + product.model}
                        </span>
                        {/* <p className="text-gray-400">{product.description}</p> */}
                        <span className="text-amber-600">
                          {" "}
                          ${product.price}
                        </span>

                        <button
                          onClick={() => handleBuyNow(product)}
                          className="bg-amber-500 text-white font-bold py-1 px-2 rounded m-auto w-full hover:bg-amber-600 transition duration-200"
                        >
                          Buy Now!
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className=" mt-4 flex items-center justify-center gap-3">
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
