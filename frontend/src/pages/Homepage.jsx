import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import brandData from "../assets/brandsData.js";
import categories from "../assets/Categories.js";
import Features from "../assets/Features.jsx";
import heroGarageImg from "../assets/car-parts-repair-garage.jpg";
import Searchbar from "../components/Searchbar";
import AdPopup from "../components/AdPopup";
import LazyImage from "../components/LazyImage";
import LogoLoop from "../components/LogoLoop.jsx";
import { useTheme } from "../context/useTheme";

const Homepage = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  const logosMemo = useMemo(
    () => brandData.map((b) => ({ src: b.image, alt: b.name })),
    []
  );

  const featuredCategories = useMemo(() => categories.slice(0, 8), []);

  const handleBrandClick = (brandName) => {
    navigate(
      `/brands/${encodeURIComponent(
        brandName.toLowerCase()
      )}?category=Air+%26+Fuel+Delivery`
    );
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };

  const handleCategoryClick = (categoryName) => {
    navigate(`/parts?category=${encodeURIComponent(categoryName)}`);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };

  return (
    <>
      <AdPopup />
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
        {/* Hero Section */}
        <section
          id="home"
          className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 pt-24 pb-12 md:pt-28 md:pb-16"
        >
          <div className="container mx-auto px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              {/* Left: Headline, Search & CTAs */}
              <div className="lg:col-span-7 flex flex-col items-start">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-5 text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-full">
                  Genuine OEM &amp; Aftermarket Parts
                </span>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                  Quality Auto Parts Built for{" "}
                  <span className="text-red-600 dark:text-red-500">
                    Every Mile
                  </span>
                </h1>

                <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                  Find verified replacement parts by vehicle brand, model, year,
                  or part number. Fast delivery and expert fitment support.
                </p>

                <div className="mt-7 w-full">
                  <Searchbar />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to="/parts"
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-6 py-3 text-sm font-semibold shadow-xs transition-colors"
                  >
                    Shop All Parts
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href="#brands"
                    className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 px-6 py-3 text-sm font-semibold transition-colors"
                  >
                    Browse Brands
                  </a>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Free shipping over $99
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    30-day easy returns
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Verified vehicle fitment
                  </span>
                </div>
              </div>

              {/* Right: Clean Store Visual */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-lg bg-slate-100 dark:bg-slate-900">
                  <img
                    src={heroGarageImg}
                    alt="Auto parts and service workshop"
                    className="w-full h-72 sm:h-80 lg:h-96 object-cover"
                  />
                  <div className="absolute inset-x-4 bottom-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-md flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Parts Catalog
                      </p>
                      <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {categories.length} Categories &bull; {brandData.length}+ Brands
                      </p>
                    </div>
                    <Link
                      to="/parts"
                      className="shrink-0 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3.5 py-2 text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      Find Parts
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Brand Logo Strip */}
        <section className="bg-gray-100 dark:bg-slate-950 border-b border-gray-200 dark:border-slate-800 py-5 transition-colors duration-200">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="relative h-16 overflow-hidden [&_img]:drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)] dark:[&_img]:drop-shadow-none">
              <LogoLoop
                logos={logosMemo}
                speed={90}
                direction="left"
                logoHeight={48}
                gap={44}
                hoverSpeed={0}
                scaleOnHover
                fadeOut
                fadeOutColor={theme === "dark" ? "#020617" : "#f3f4f6"}
                ariaLabel="Supported vehicle brands"
              />
            </div>
          </div>
        </section>

        {/* Shop by Category */}
        <section id="categories" className="py-14 md:py-16">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  Shop by Category
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Explore essential replacement components and accessories.
                </p>
              </div>
              <Link
                to="/parts"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline"
              >
                View all categories
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
              {featuredCategories.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => handleCategoryClick(category.name)}
                  className="group flex items-center gap-3.5 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500/50 dark:hover:border-red-500/50 hover:shadow-sm transition-all text-left cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 p-2">
                    <LazyImage
                      src={category.image}
                      alt={category.name}
                      sizes="48px"
                      className="w-full h-full object-contain invert opacity-80 dark:invert-0 dark:opacity-100 group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-red-600 dark:group-hover:text-red-400 line-clamp-2 transition-colors">
                    {category.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Top Brands Grid */}
        <section
          id="brands"
          className="py-14 md:py-16 bg-white dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800"
        >
          <div className="container mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Top Brands We Support
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Select your vehicle make to browse compatible parts.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
              {brandData.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => handleBrandClick(brand.name)}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center justify-between gap-3.5 hover:border-red-500/50 dark:hover:border-red-500/50 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="h-20 w-full rounded-lg bg-gray-100 dark:bg-slate-800/80 flex items-center justify-center p-3 transition-colors">
                    <LazyImage
                      src={brand.image}
                      alt={brand.name}
                      sizes="(max-width: 1024px) 33vw, 200px"
                      className="max-h-14 w-auto object-contain drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)] dark:drop-shadow-none group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="w-full text-center">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {brand.name}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
                      Explore parts
                      <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us / About Section */}
        <section id="about" className="py-14 md:py-20">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-block px-3 py-1 mb-3 text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 rounded-full border border-red-200 dark:border-red-900/50">
                Why Choose SK Auto Care
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                Built for Drivers &amp; Workshops
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                We combine verified OEM &amp; aftermarket parts with competitive
                pricing and dependable support.
              </p>
            </div>

            {/* 4-column Feature Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
              {Features.map((feature, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col items-start gap-3 shadow-xs"
                >
                  <div className="w-11 h-11 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
                    {feature.icon}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Trust Stats & Support Banner */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-center shadow-xs">
              <div className="lg:col-span-6">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  Trusted by Thousands of Vehicle Owners
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                  Need help confirming part compatibility? Reach out to our
                  team or browse our full catalog to find the exact fit for your
                  vehicle.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/parts"
                    className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                  >
                    Browse Catalog
                  </Link>
                  <a
                    href="https://wa.me/971547530870"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 px-5 py-2.5 text-sm font-semibold transition-colors"
                  >
                    Chat with Support
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-3 gap-3 sm:gap-4">
                <div className="text-center p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    10k+
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Parts Sold
                  </div>
                </div>
                <div className="text-center p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    4.9★
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Rating
                  </div>
                </div>
                <div className="text-center p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    5k+
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Customers
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Homepage;
