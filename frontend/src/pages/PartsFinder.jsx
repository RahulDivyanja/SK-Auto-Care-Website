import categories from "../assets/Categories";
import { useSearchParams, useParams } from "react-router-dom";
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
  const initialSubmodel = searchParams.get("submodel") || "";
  const initialYear = searchParams.get("year") || "";

  // Database state
  const [brands, setBrands] = useState([]);
  const [brandsLoading, setBrandsLoading] = useState(true);
  const [brandsError, setBrandsError] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [submodels, setSubmodels] = useState([]);
  const [yearOptions, setYearOptions] = useState([]);
  
  // Filter state
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [selectedModel, setSelectedModel] = useState(initialModel);
  const [selectedSubmodel, setSelectedSubmodel] = useState(initialSubmodel);
  const [selectedYear, setSelectedYear] = useState(initialYear);
  
  // UI state
  const [categoryParam, setCategoryParam] = useState(initialCategory);
  const [searchValue, setSearchValue] = useState(initialQuery);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const limit = 12;

  // Load all brands on mount - ONLY ONCE
  useEffect(() => {
    const loadBrands = async () => {
      setBrandsLoading(true);
      setBrandsError(null);
      try {
        const res = await API.get("/brands");
        
        const payload = res.data;
        const brandsList = Array.isArray(payload) ? payload : Array.isArray(payload.brands) ? payload.brands : [];
        setBrands(brandsList);
      } catch (err) {
        console.error("Error loading brands:", err);
        setBrandsError(err.message || "Failed to load brands");
      } finally {
        setBrandsLoading(false);
      }
    };
    loadBrands();
  }, []);

  // Sync brand from URL params when brands are loaded
  useEffect(() => {
    if(brandsLoading) return;

    if (brands.length === 0) {
      return;
    };

    // If brandName from URL, find matching brand ID
    if (brandName) {
      const matchedBrand = brands.find(b => b.name === brandName);
      if (matchedBrand) {
        setSelectedBrand(matchedBrand._id);
      }
    } else if (initialBrand) {
      // If initialBrand from query param, try to find it
      const matchedBrand = brands.find(b => b._id === initialBrand || b.name === initialBrand);
      if (matchedBrand) {
        setSelectedBrand(matchedBrand._id);
      }
    }
  }, [brands, brandName, initialBrand, brandsLoading]);

  // Load vehicles when brand is selected
  useEffect(() => {
    if (!selectedBrand) {
      setVehicles([]);
      setSelectedModel("");
      setSelectedVehicleId("");
      setSubmodels([]);
      setSelectedSubmodel("");
      setYearOptions([]);
      setSelectedYear("");
      return;
    }
    
    const loadVehicles = async () => {
      try {
        const res = await API.get(`/brands/${selectedBrand}/models`);
        const vehiclesList = Array.isArray(res.data) ? res.data : [];
        setVehicles(vehiclesList);
        
        // If initialModel exists, find matching vehicle
        if (initialModel) {
          const matchingVehicle = vehiclesList.find(v => v.modelName === initialModel);
          if (matchingVehicle) {
            setSelectedModel(initialModel);
            setSelectedVehicleId(matchingVehicle._id);
          } else {
            setSelectedModel("");
            setSelectedVehicleId("");
          }
        } else {
          setSelectedModel("");
          setSelectedVehicleId("");
        }
        setSubmodels([]);
        setSelectedSubmodel("");
        setYearOptions([]);
        setSelectedYear("");
      } catch (err) {
        console.error("Error loading vehicles:", err);
      }
    };
    
    loadVehicles();
  }, [selectedBrand, initialModel]);

  // Load submodels when vehicle is selected
  useEffect(() => {
    if (!selectedVehicleId) {
      setSubmodels([]);
      setSelectedSubmodel("");
      setYearOptions([]);
      setSelectedYear("");
      return;
    }
    
    const loadSubmodels = async () => {
      try {
        const res = await API.get(`/vehicles/${selectedVehicleId}/submodels`);
        const submodelsList = Array.isArray(res.data) ? res.data : [];
        setSubmodels(submodelsList);
        
        // If initialSubmodel exists, find matching submodel
        if (initialSubmodel) {
          const matchingSubmodel = submodelsList.find(s => s.submodelName === initialSubmodel);
          if (matchingSubmodel) {
            setSelectedSubmodel(initialSubmodel);
            setYearOptions(matchingSubmodel.years || []);
          } else {
            setSelectedSubmodel("");
            setYearOptions([]);
            setSelectedYear("");
          }
        } else {
          setSelectedSubmodel("");
          setYearOptions([]);
          setSelectedYear("");
        }
      } catch (err) {
        console.error("Error loading submodels:", err);
      }
    };
    
    loadSubmodels();
  }, [selectedVehicleId, initialSubmodel]);

  // Handle initial year from URL param
  useEffect(() => {
    if (initialYear && yearOptions.length > 0) {
      if (yearOptions.includes(parseInt(initialYear))) {
        setSelectedYear(initialYear);
      } else {
        setSelectedYear("");
      }
    }
  }, [yearOptions, initialYear]);

  // Reset page on filter changes
  useEffect(() => {
    setPage(1);
  }, [selectedBrand, selectedModel, selectedSubmodel, selectedYear, categoryParam, searchValue]);

  // Sync URL params when filters change (only after initial load)
  const syncSearchParams = useCallback((overrides = {}) => {
    const nextBrand = overrides.selectedBrand ?? selectedBrand;
    const nextModel = overrides.selectedModel ?? selectedModel;
    const nextSubmodel = overrides.selectedSubmodel ?? selectedSubmodel;
    const nextYear = overrides.selectedYear ?? selectedYear;
    const nextCategory = overrides.categoryParam ?? categoryParam;
    const nextSearchValue = overrides.searchValue ?? searchValue;
    
    const params = {};
    if (!brandName && nextBrand) {
      const brandObj = brands.find(b => b._id === nextBrand);
      params.brand = brandObj?.name || nextBrand;
    }
    if (nextModel) params.model = nextModel;
    if (nextSubmodel) params.submodel = nextSubmodel;
    if (nextYear) params.year = nextYear;
    if (nextCategory) params.category = nextCategory;
    if (nextSearchValue) params.q = nextSearchValue;
    setSearchParams(params, { replace: true });
  }, [brandName, brands, categoryParam, searchValue, selectedBrand, selectedModel, selectedSubmodel, selectedYear, setSearchParams]);

  // Fetch products
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Get brand name from brandName param or selected brand
        let brandNameForQuery = brandName;
        if (!brandNameForQuery && selectedBrand) {
          const brandObj = brands.find(b => b._id === selectedBrand);
          brandNameForQuery = brandObj?.name;
        }

        const res = await API.get("/products", {
          params: {
            brand: brandNameForQuery || undefined,
            q: searchValue || undefined,
            category: categoryParam || undefined,
            model: selectedModel || undefined,
            submodel: selectedSubmodel || undefined,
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
  }, [brandName, selectedBrand, selectedModel, selectedSubmodel, selectedYear, searchValue, categoryParam, page, brands]);

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(pages, p + 1));

  // Update category filter and sync URL params
  const updateFilterAndSync = (category) => {
    setCategoryParam(category);
    // sync immediately using override to avoid waiting for state update
    syncSearchParams({ categoryParam: category });
  };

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
    <div className="overflow-x-hidden bg-gray-900 min-h-screen">
      <div className="container mx-auto px-4 pt-24 md:pt-28">

        {/* ═══════ Desktop Filter Bar ═══════ */}
        <div className="hidden md:flex items-center gap-3 mb-6 w-full bg-gray-700/10 px-4 py-3 rounded-2xl">
          {/* Brand */}
          <select
            value={selectedBrand}
            onChange={(e) => {
              const brandId = e.target.value;
              setSelectedBrand(brandId);
              
              // Navigate to brand page or sync params
              if (brandId) {
                const brandObj = brands.find(b => b._id === brandId);
                if (brandObj) {
                  if (brandName) {
                    navigate(`/brands/${encodeURIComponent(brandObj.name)}`);
                  } else {
                    syncSearchParams({ selectedBrand: brandId });
                  }
                }
              }
            }}
            disabled={brandsLoading || brandsError}
            className="flex-1 bg-gray-800 text-white text-base md:text-[16px] px-4 py-2.5 rounded-[8px] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none cursor-pointer disabled:opacity-50"
          >
            <option value="">
              {brandsLoading ? "Loading Brands..." : brandsError ? "Error Loading" : brands.length === 0 ? "No Brands" : "Select Brand"}
            </option>
            {brands.map((b) => (
              <option key={b._id} value={b._id}>{b.name}</option>
            ))}
          </select>

          {/* Model */}
          <select
            disabled={!selectedBrand || vehicles.length === 0}
            value={selectedVehicleId}
            onChange={(e) => {
              const vehicleId = e.target.value;
              setSelectedVehicleId(vehicleId);
              const vehicle = vehicles.find((v) => v._id === vehicleId);
              if (vehicle) {
                setSelectedModel(vehicle.modelName);
                setSubmodels([]);
                setSelectedSubmodel("");
                setYearOptions([]);
                setSelectedYear("");
                syncSearchParams({ selectedModel: vehicle.modelName });
              } else {
                setSelectedModel("");
                syncSearchParams({ selectedModel: "" });
              }
            }}
            className="flex-1 bg-gray-800 text-white text-base md:text-[16px] px-4 py-2.5 rounded-[8px] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{selectedBrand ? "Select Model" : "Select Brand First"}</option>
            {vehicles.map((v) => (
              <option key={v._id} value={v._id}>{v.modelName}</option>
            ))}
          </select>

          {/* Submodel */}
          <select
            disabled={!selectedModel || submodels.length === 0}
            value={selectedSubmodel}
            onChange={(e) => {
              const submodelName = e.target.value;
              setSelectedSubmodel(submodelName);
              const submodelObj = submodels.find(s => s.submodelName === submodelName);
              if (submodelObj) {
                setYearOptions(submodelObj.years || []);
                setSelectedYear("");
              } else {
                setYearOptions([]);
                setSelectedYear("");
              }
              syncSearchParams({ selectedSubmodel: submodelName });
            }}
            className="flex-1 bg-gray-800 text-white text-base md:text-[16px] px-4 py-2.5 rounded-[8px] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{selectedModel ? "Select Submodel" : "Select Model First"}</option>
            {submodels.map((s) => (
              <option key={s._id} value={s.submodelName}>{s.submodelName}</option>
            ))}
          </select>

          {/* Year */}
          <select
            disabled={!selectedSubmodel || yearOptions.length === 0}
            value={selectedYear}
            onChange={(e) => {
              const year = e.target.value;
              setSelectedYear(year);
              syncSearchParams({ selectedYear: year });
            }}
            className="flex-1 bg-gray-800 text-white text-base md:text-[16px] px-4 py-2.5 rounded-[8px] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{selectedSubmodel ? "Select Year" : "Select Submodel First"}</option>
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
                      const brandId = e.target.value;
                      setSelectedBrand(brandId);
                      if (brandId) {
                        const brandObj = brands.find(b => b._id === brandId);
                        if (brandObj) {
                          if (brandName) {
                            navigate(`/brands/${encodeURIComponent(brandObj.name)}`);
                          } else {
                            syncSearchParams({ selectedBrand: brandId });
                          }
                        }
                      }
                    }}
                    disabled={brandsLoading || brandsError}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 disabled:opacity-50"
                  >
                    <option value="">
                      {brandsLoading ? "Loading..." : brandsError ? "Error Loading" : brands.length === 0 ? "No Brands" : "All Brands"}
                    </option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                {/* Model */}
                <div>
                  <label htmlFor="mobile-model" className="sr-only">Model</label>
                  <select
                    id="mobile-model"
                    disabled={!selectedBrand || vehicles.length === 0}
                    value={selectedVehicleId}
                    onChange={(e) => {
                      const vehicleId = e.target.value;
                      setSelectedVehicleId(vehicleId);
                      const vehicle = vehicles.find((v) => v._id === vehicleId);
                      if (vehicle) {
                        setSelectedModel(vehicle.modelName);
                        setSubmodels([]);
                        setSelectedSubmodel("");
                        setYearOptions([]);
                        setSelectedYear("");
                        syncSearchParams({ selectedModel: vehicle.modelName });
                      } else {
                        setSelectedModel("");
                        syncSearchParams({ selectedModel: "" });
                      }
                    }}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 disabled:opacity-50"
                  >
                    <option value="">{selectedBrand ? "Select Model" : "Select Brand First"}</option>
                    {vehicles.map((v) => (
                      <option key={v._id} value={v._id}>{v.modelName}</option>
                    ))}
                  </select>
                </div>

                {/* Submodel */}
                <div>
                  <label htmlFor="mobile-submodel" className="sr-only">Submodel</label>
                  <select
                    id="mobile-submodel"
                    disabled={!selectedModel || submodels.length === 0}
                    value={selectedSubmodel}
                    onChange={(e) => {
                      const submodelName = e.target.value;
                      setSelectedSubmodel(submodelName);
                      const submodelObj = submodels.find(s => s.submodelName === submodelName);
                      if (submodelObj) {
                        setYearOptions(submodelObj.years || []);
                        setSelectedYear("");
                      } else {
                        setYearOptions([]);
                        setSelectedYear("");
                      }
                      syncSearchParams({ selectedSubmodel: submodelName });
                    }}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 disabled:opacity-50"
                  >
                    <option value="">{selectedModel ? "Select Submodel" : "Select Model First"}</option>
                    {submodels.map((s) => (
                      <option key={s._id} value={s.submodelName}>{s.submodelName}</option>
                    ))}
                  </select>
                </div>

                {/* Year */}
                <div>
                  <label htmlFor="mobile-year" className="sr-only">Year</label>
                  <select
                    id="mobile-year"
                    disabled={!selectedSubmodel || yearOptions.length === 0}
                    value={selectedYear}
                    onChange={(e) => {
                      const year = e.target.value;
                      setSelectedYear(year);
                      syncSearchParams({ selectedYear: year });
                    }}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 disabled:opacity-50"
                  >
                    <option value="">{selectedSubmodel ? "Select Year" : "Select Submodel First"}</option>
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
                          updateFilterAndSync(c.name);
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
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 items-start mb-24 md:mb-28">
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
                    onClick={() => updateFilterAndSync(category.name)}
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
