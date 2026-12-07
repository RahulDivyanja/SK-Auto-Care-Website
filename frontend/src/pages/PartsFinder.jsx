import categories from "../assets/Categories";
import { useSearchParams, useParams, useNavigate } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { Search, SlidersHorizontal, X, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import API from "../services/api";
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

  // Load all brands on mount
  useEffect(() => {
    const loadBrands = async () => {
      setBrandsLoading(true);
      setBrandsError(null);
      try {
        const res = await API.get("/brands");
        const payload = res.data;
        const brandsList = Array.isArray(payload)
          ? payload
          : Array.isArray(payload.brands)
          ? payload.brands
          : [];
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
    if (brandsLoading || brands.length === 0) return;

    if (brandName) {
      const matchedBrand = brands.find(
        (b) => b.name.toLowerCase() === brandName.toLowerCase()
      );
      if (matchedBrand) {
        setSelectedBrand(matchedBrand._id);
      }
    } else if (initialBrand) {
      const matchedBrand = brands.find(
        (b) =>
          b._id === initialBrand ||
          b.name.toLowerCase() === initialBrand.toLowerCase()
      );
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

        if (initialModel) {
          const matchingVehicle = vehiclesList.find(
            (v) => v.modelName === initialModel
          );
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

        if (initialSubmodel) {
          const matchingSubmodel = submodelsList.find(
            (s) => s.submodelName === initialSubmodel
          );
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
      if (yearOptions.includes(parseInt(initialYear, 10))) {
        setSelectedYear(initialYear);
      } else {
        setSelectedYear("");
      }
    }
  }, [yearOptions, initialYear]);

  // Reset page on filter changes
  useEffect(() => {
    setPage(1);
  }, [
    selectedBrand,
    selectedModel,
    selectedSubmodel,
    selectedYear,
    categoryParam,
    searchValue,
  ]);

  // Sync URL params when filters change
  const syncSearchParams = useCallback(
    (overrides = {}) => {
      const nextBrand = overrides.selectedBrand ?? selectedBrand;
      const nextModel = overrides.selectedModel ?? selectedModel;
      const nextSubmodel = overrides.selectedSubmodel ?? selectedSubmodel;
      const nextYear = overrides.selectedYear ?? selectedYear;
      const nextCategory = overrides.categoryParam ?? categoryParam;
      const nextSearchValue = overrides.searchValue ?? searchValue;

      const params = {};
      if (!brandName && nextBrand) {
        const brandObj = brands.find((b) => b._id === nextBrand);
        params.brand = brandObj?.name || nextBrand;
      }
      if (nextModel) params.model = nextModel;
      if (nextSubmodel) params.submodel = nextSubmodel;
      if (nextYear) params.year = nextYear;
      if (nextCategory) params.category = nextCategory;
      if (nextSearchValue) params.q = nextSearchValue;
      setSearchParams(params, { replace: true });
    },
    [
      brandName,
      brands,
      categoryParam,
      searchValue,
      selectedBrand,
      selectedModel,
      selectedSubmodel,
      selectedYear,
      setSearchParams,
    ]
  );

  // Fetch products
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        let brandNameForQuery = brandName;
        if (!brandNameForQuery && selectedBrand) {
          const brandObj = brands.find((b) => b._id === selectedBrand);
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
        if (
          err?.code === "ERR_CANCELED" ||
          err?.name === "CanceledError" ||
          err?.name === "AbortError"
        )
          return;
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
  }, [
    brandName,
    selectedBrand,
    selectedModel,
    selectedSubmodel,
    selectedYear,
    searchValue,
    categoryParam,
    page,
    brands,
  ]);

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(pages, p + 1));

  const updateFilterAndSync = (category) => {
    setCategoryParam(category);
    syncSearchParams({ categoryParam: category });
  };

  const handleSearch = () => {
    const normalizedSearch = searchValue.trim();
    setSearchValue(normalizedSearch);
    syncSearchParams({ searchValue: normalizedSearch });
  };

  const handleResetFilters = () => {
    setSelectedBrand("");
    setSelectedVehicleId("");
    setSelectedModel("");
    setSelectedSubmodel("");
    setSelectedYear("");
    setCategoryParam("");
    setSearchValue("");
    if (brandName) {
      navigate("/parts");
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleBuyNow = (product) => {
    navigate("/checkout", { state: { product } });
  };

  const hasActiveFilters = Boolean(
    selectedBrand ||
      selectedModel ||
      selectedSubmodel ||
      selectedYear ||
      categoryParam ||
      searchValue ||
      brandName
  );

  const selectClass =
    "w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="container mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white capitalize">
              {brandName ? `${brandName} Auto Parts` : "Find Auto Parts"}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Filter by vehicle make, model, year, or part category.
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          )}
        </div>

        {/* Desktop Filter Bar */}
        <div className="hidden md:grid md:grid-cols-12 gap-3 mb-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          {/* Brand */}
          <div className="col-span-2">
            <select
              aria-label="Select Brand"
              value={selectedBrand}
              onChange={(e) => {
                const brandId = e.target.value;
                setSelectedBrand(brandId);
                if (brandId) {
                  const brandObj = brands.find((b) => b._id === brandId);
                  if (brandObj) {
                    if (brandName) {
                      navigate(`/brands/${encodeURIComponent(brandObj.name)}`);
                    } else {
                      syncSearchParams({ selectedBrand: brandId });
                    }
                  }
                } else {
                  if (brandName) {
                    navigate("/parts");
                  } else {
                    syncSearchParams({ selectedBrand: "" });
                  }
                }
              }}
              disabled={brandsLoading || Boolean(brandsError)}
              className={selectClass}
            >
              <option value="">
                {brandsLoading
                  ? "Loading Brands..."
                  : brandsError
                  ? "Error Loading"
                  : brands.length === 0
                  ? "No Brands"
                  : "All Brands"}
              </option>
              {brands.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Model */}
          <div className="col-span-2">
            <select
              aria-label="Select Model"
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
              className={selectClass}
            >
              <option value="">
                {selectedBrand ? "All Models" : "Select Brand First"}
              </option>
              {vehicles.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.modelName}
                </option>
              ))}
            </select>
          </div>

          {/* Submodel */}
          <div className="col-span-2">
            <select
              aria-label="Select Submodel"
              disabled={!selectedModel || submodels.length === 0}
              value={selectedSubmodel}
              onChange={(e) => {
                const submodelName = e.target.value;
                setSelectedSubmodel(submodelName);
                const submodelObj = submodels.find(
                  (s) => s.submodelName === submodelName
                );
                if (submodelObj) {
                  setYearOptions(submodelObj.years || []);
                  setSelectedYear("");
                } else {
                  setYearOptions([]);
                  setSelectedYear("");
                }
                syncSearchParams({ selectedSubmodel: submodelName });
              }}
              className={selectClass}
            >
              <option value="">
                {selectedModel ? "All Submodels" : "Select Model First"}
              </option>
              {submodels.map((s) => (
                <option key={s._id} value={s.submodelName}>
                  {s.submodelName}
                </option>
              ))}
            </select>
          </div>

          {/* Year */}
          <div className="col-span-2">
            <select
              aria-label="Select Year"
              disabled={!selectedSubmodel || yearOptions.length === 0}
              value={selectedYear}
              onChange={(e) => {
                const year = e.target.value;
                setSelectedYear(year);
                syncSearchParams({ selectedYear: year });
              }}
              className={selectClass}
            >
              <option value="">
                {selectedSubmodel ? "All Years" : "Select Submodel"}
              </option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="col-span-4 relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-20 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="Search part name or number..."
            />
            <button
              type="button"
              onClick={handleSearch}
              className="absolute right-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md px-3.5 py-1.5 text-xs transition-colors cursor-pointer"
            >
              Search
            </button>
          </div>
        </div>

        {/* Mobile: Search & Filters button */}
        <div className="md:hidden mb-4">
          <button
            type="button"
            onClick={() => setShowSearchModal(true)}
            className="w-full text-left text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl shadow-xs flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-red-600" />
              Search &amp; Vehicle Filters
            </span>
            {categoryParam && (
              <span className="text-xs px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400">
                {categoryParam}
              </span>
            )}
          </button>
        </div>

        {/* Mobile: Search & Filters Modal */}
        {showSearchModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
              aria-hidden="true"
              onClick={() => setShowSearchModal(false)}
            />
            <div
              role="dialog"
              aria-modal="true"
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-900 dark:text-white text-lg font-bold">
                  Search &amp; Filters
                </h3>
                <button
                  onClick={() => setShowSearchModal(false)}
                  aria-label="Close search modal"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Brand */}
                <div>
                  <label htmlFor="mobile-brand" className="sr-only">
                    Brand
                  </label>
                  <select
                    id="mobile-brand"
                    value={selectedBrand}
                    onChange={(e) => {
                      const brandId = e.target.value;
                      setSelectedBrand(brandId);
                      if (brandId) {
                        const brandObj = brands.find((b) => b._id === brandId);
                        if (brandObj) {
                          if (brandName) {
                            navigate(
                              `/brands/${encodeURIComponent(brandObj.name)}`
                            );
                          } else {
                            syncSearchParams({ selectedBrand: brandId });
                          }
                        }
                      }
                    }}
                    disabled={brandsLoading || Boolean(brandsError)}
                    className={selectClass}
                  >
                    <option value="">
                      {brandsLoading
                        ? "Loading..."
                        : brandsError
                        ? "Error Loading"
                        : brands.length === 0
                        ? "No Brands"
                        : "All Brands"}
                    </option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Model */}
                <div>
                  <label htmlFor="mobile-model" className="sr-only">
                    Model
                  </label>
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
                    className={selectClass}
                  >
                    <option value="">
                      {selectedBrand ? "All Models" : "Select Brand First"}
                    </option>
                    {vehicles.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.modelName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Submodel */}
                <div>
                  <label htmlFor="mobile-submodel" className="sr-only">
                    Submodel
                  </label>
                  <select
                    id="mobile-submodel"
                    disabled={!selectedModel || submodels.length === 0}
                    value={selectedSubmodel}
                    onChange={(e) => {
                      const submodelName = e.target.value;
                      setSelectedSubmodel(submodelName);
                      const submodelObj = submodels.find(
                        (s) => s.submodelName === submodelName
                      );
                      if (submodelObj) {
                        setYearOptions(submodelObj.years || []);
                        setSelectedYear("");
                      } else {
                        setYearOptions([]);
                        setSelectedYear("");
                      }
                      syncSearchParams({ selectedSubmodel: submodelName });
                    }}
                    className={selectClass}
                  >
                    <option value="">
                      {selectedModel ? "All Submodels" : "Select Model First"}
                    </option>
                    {submodels.map((s) => (
                      <option key={s._id} value={s.submodelName}>
                        {s.submodelName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year */}
                <div>
                  <label htmlFor="mobile-year" className="sr-only">
                    Year
                  </label>
                  <select
                    id="mobile-year"
                    disabled={!selectedSubmodel || yearOptions.length === 0}
                    value={selectedYear}
                    onChange={(e) => {
                      const year = e.target.value;
                      setSelectedYear(year);
                      syncSearchParams({ selectedYear: year });
                    }}
                    className={selectClass}
                  >
                    <option value="">
                      {selectedSubmodel ? "All Years" : "Select Submodel First"}
                    </option>
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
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
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 text-sm"
                    placeholder="Search parts, brand, or part number"
                  />
                </div>

                {/* Categories */}
                <div>
                  <h4 className="text-slate-900 dark:text-white text-sm font-semibold mb-2">
                    Categories
                  </h4>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    <button
                      type="button"
                      onClick={() => {
                        updateFilterAndSync("");
                        setShowSearchModal(false);
                      }}
                      className={`text-xs font-medium p-2 rounded-lg text-left border ${
                        !categoryParam
                          ? "bg-red-50 dark:bg-red-950/40 border-red-500 text-red-600 dark:text-red-400"
                          : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      All Categories
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => {
                          updateFilterAndSync(c.name);
                          setShowSearchModal(false);
                        }}
                        className={`flex items-center gap-2 text-xs font-medium p-2 rounded-lg text-left border ${
                          categoryParam === c.name
                            ? "bg-red-50 dark:bg-red-950/40 border-red-500 text-red-600 dark:text-red-400"
                            : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <img
                          src={c.image}
                          alt=""
                          className="h-4 w-4 object-contain shrink-0 invert opacity-80 dark:invert-0 dark:opacity-100"
                        />
                        <span className="truncate">{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleResetFilters();
                      setShowSearchModal(false);
                    }}
                    className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold py-2.5 rounded-lg text-sm"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleSearch();
                      setShowSearchModal(false);
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg text-sm"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content: Sidebar + Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
          {/* Category Sidebar */}
          <aside className="sidebar hidden md:block col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs md:sticky md:top-20 md:max-h-[calc(100vh-6rem)] overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Part Categories
              </h2>
            </div>
            <ul className="sidebar-list overflow-y-auto max-h-[calc(100vh-10rem)] p-2 space-y-1">
              <li
                onClick={() => updateFilterAndSync("")}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm font-semibold transition-colors ${
                  !categoryParam
                    ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-l-4 border-red-600"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <span>All Categories</span>
              </li>
              {categories.map((category) => {
                const active = categoryParam === category.name;
                return (
                  <li
                    key={category.name}
                    onClick={() => updateFilterAndSync(category.name)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm font-medium transition-colors ${
                      active
                        ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-semibold border-l-4 border-red-600"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <LazyImage
                      src={category.image}
                      alt={category.name}
                      sizes="24px"
                      className="h-5 w-5 object-contain shrink-0 invert opacity-80 dark:invert-0 dark:opacity-100"
                    />
                    <span className="truncate">{category.name}</span>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Products Area */}
          <div className="md:col-span-3">
            {error && (
              <div className="mb-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-sm text-center">
                {error}
              </div>
            )}

            {loading ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-16 flex flex-col items-center justify-center gap-3">
                <ThreeDot color="#dc2626" size="42px" />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Loading matching auto parts...
                </p>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  No matching parts found
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Try adjusting your vehicle filters, category, or search term.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset All Filters
                  </button>
                )}
              </div>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {products.map((product) => (
                  <ProductCard
                    key={product._id || product.id}
                    product={product}
                    onBuy={() => handleBuyNow(product)}
                  />
                ))}
              </ul>
            )}

            {/* Pagination */}
            {!loading && products.length > 0 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  onClick={goPrev}
                  disabled={page <= 1}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400 px-2">
                  Page {page} of {pages}
                </span>
                <button
                  onClick={goNext}
                  disabled={page >= pages}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PartsFinder;
