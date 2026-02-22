import React, { useMemo } from "react";
import brandData from "../assets/brandsData.js";
import { useNavigate } from "react-router-dom";
import Searchbar from "../components/Searchbar";
import AdPopup from "../components/AdPopup";
import LazyImage from "../components/LazyImage";
import LiquidEther from "../components/LiquidEther.jsx";
import Particles from "../components/Particles.jsx";
import SpotlightCard from "../components/SpotlightCard.jsx";
import Features from "../assets/Features.jsx";
import LogoLoop from "../components/LogoLoop.jsx";

const Homepage = () => {
  const navigate = useNavigate();
  const particleColors = useMemo(() => ["#ffffff", "#ffffff"], []);
  const logosMemo = useMemo(() => brandData.map((b) => ({ src: b.image, alt: b.name })), []);

  const handleBrandClick = (brandName) => {
    navigate(`/brands/${encodeURIComponent(brandName.toLowerCase())}?category=Air+%26+Fuel+Delivery`);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };
  return (
    <>
      <AdPopup />
      <main>
        {/* clear fixed navbar */}
        <section
          id="home"
          className="relative bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 text-white min-h-[auto] lg:min-h-screen overflow-hidden w-full z-0"
        >
          {/* <div className="absolute inset-0 z-0">
            <LiquidEther />
          </div> */}
          <div className="absolute inset-0 z-10">
            <Particles
              particleColors={particleColors}
              particleCount={200}
              particleSpread={10}
              speed={0.1}
              particleBaseSize={100}
              moveParticlesOnHover={true}
              alphaParticles={false}
              disableRotation={false}
            />
          </div>

          <div className="container mx-auto px-4 sm:px-6 pt-6 pb-8 md:py-20 lg:py-28 relative z-20">
            <div className="relative grid gap-4 sm:gap-6 md:gap-8 md:grid-cols-2 md:items-center lg:m-10 z-20">
              {/* Left: headline + search + CTAs */}
              <div className="flex-auto flex-col mt-20 md:mt-0 lg:mt-0">
                <h1 className=" text-2xl md:text-4xl lg:text-4xl font-extrabold leading-tight ">
                  Premium Auto Parts & Service for Your Vehicle
                </h1>
                <p className="mt-6 text-gray-300 max-w-xl lg:text-2xl z-20">
                  Fast delivery, trusted brands and expert support. Find parts
                  by model, brand or part number or contact our team for help.
                </p>

                {/* Search / quick find */}
                <div className="mt-8 w-full max-w-lg">
                  <Searchbar />
                </div>

                {/* CTAs */}
                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="/#brands"
                    className="inline-block rounded-full bg-red-600 hover:bg-red-700 px-5 py-3 font-semibold"
                  >
                    Browse Brands
                  </a>
                  <a
                    href="/#footer"
                    className="inline-block rounded-full bg-transparent border border-white/20 px-5 py-3 text-white/90 hover:bg-white/5"
                  >
                    Get Support
                  </a>
                </div>

                {/* <ul className="mt-6 flex flex-wrap gap-6 lg:text-[18px] text-gray-300">
                  <li>Free shipping over $99</li>
                  <li>30-day returns</li>
                  <li>Verified OEM & aftermarket parts</li>
                </ul> */}
              </div>
              {/* Right: illustrative graphic */}
              <div className="flex items-center justify-center">
                <div className="w-full max-w-md mt-10 md:mt-0">
                  {/* simple SVG illustration (keeps file self-contained) */}
                  <svg
                    viewBox="0 0 640 480"
                    className="w-full h-auto rounded-2xl shadow-2xl"
                    xmlns="http://www.w3.org/2000/svg"
                    role="img"
                    aria-labelledby="heroIllustrationTitle"
                  >
                    <title id="heroIllustrationTitle">
                      Car parts illustration
                    </title>
                    <defs>
                      <linearGradient id="g" x1="0" x2="1">
                        <stop offset="0" stopColor="#ef4444" />
                        <stop offset="1" stopColor="#f97316" />
                      </linearGradient>
                    </defs>
                    <rect
                      width="100%"
                      height="100%"
                      rx="16"
                      fill="url(#g)"
                      opacity="0.12"
                    />
                    <g transform="translate(40,40)">
                      <rect
                        x="0"
                        y="220"
                        width="560"
                        height="40"
                        rx="10"
                        fill="#111827"
                        opacity="0.15"
                      />
                      <g transform="translate(40,20)">
                        <rect
                          x="0"
                          y="80"
                          width="440"
                          height="150"
                          rx="12"
                          fill="#0f172a"
                        />
                        <circle cx="80" cy="170" r="30" fill="#111827" />
                        <circle cx="360" cy="170" r="30" fill="#111827" />
                        <rect
                          x="40"
                          y="30"
                          width="360"
                          height="40"
                          rx="8"
                          fill="#0b1220"
                          opacity="0.9"
                        />
                        <text
                          x="60"
                          y="58"
                          fill="#fff"
                          fontSize="20"
                          fontFamily="sans-serif"
                        >
                          SK Auto Care
                        </text>
                      </g>
                    </g>
                  </svg>
                </div>
              </div>
              {/* Bottom of hero section - trust bar */}
              <div className="relative h-[100px] overflow-hidden mt-4 sm:mt-6 md:mt-15 col-span-auto md:col-span-2 lg:col-span-2">
                <LogoLoop
                  logos={logosMemo}
                  speed={120}
                  direction="left"
                  logoHeight={68}
                  gap={40}
                  hoverSpeed={0}
                  scaleOnHover
                  fadeOut
                  fadeOutColor="bg-gray-900"
                  ariaLabel="Technology partners"
                />
                
              </div>
            </div>
          </div>
        </section>

        {/* Brands grid */}
        <section id="brands" className="bg-gray-950 pb-10 lg:p-10">
          <div className="container mx-auto px-4 py-12">
            <h2 className="text-3xl font-bold mb-6 text-white">
              Top Brands We Support
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
              {brandData.map((brand) => (
                <div
                  key={brand.id}
                  className="bg-gray-900 rounded-lg p-6 text-center shadow transition-shadow hover:bg-gray-700"
                >
                  <LazyImage
                    src={brand.image}
                    alt={brand.name}
                    sizes="(max-width: 1024px) 33vw, 200px"
                    className="mx-auto h-20 w-auto object-contain"
                  />
                  <button
                    onClick={() => handleBrandClick(brand.name)}
                    className="mt-2 inline-block rounded-full bg-red-600 hover:bg-red-700 px-5 py-2 font-semibold text-white"
                  >
                    <span>Explore</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About section */}
        <section
          id="about"
          className="bg-gradient-to-b from-gray-950 to-gray-900 pb-20"
        >
          <div className="container mx-auto px-6">
            {/* Section header */}
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 mb-4 text-sm font-medium text-red-400 bg-red-500/10 rounded-full border border-red-500/20">
                Who We Are
              </span>
              <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
                About SK Auto Care
              </h2>
              <p className="text-gray-400 text-lg max-w-3xl mx-auto leading-relaxed">
                Your trusted partner for premium automotive parts and expert
                service. We're dedicated to keeping your vehicle running at its
                best with quality parts, competitive pricing, and unmatched
                customer support.
              </p>
            </div>

            {/* Two-column layout */}
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-16 ">
              {/* Left: Image */}
              <div className="rounded-3xl overflow-hidden md:max-h-105">
   
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-1 gap-4 w-full">
                  {Features.map((feature, index) => (
                    <SpotlightCard
                      key={index}
                      className="custom-spotlight-card"
                      spotlightColor="rgba(0, 229, 255, 0.2)"
                    >
                      <div className=" flex items-center space-x-3 p-2">
                        {/* Icon Circle */}
                        <div className="flex-shrink-0">
                          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-slate-800 text-red-600 border border-slate-600 text-lg">
                            {feature.icon}
                          </div>
                        </div>

                        {/* Text Content */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-bold text-white truncate">
                            {feature.title}
                          </h3>
                          <p className="text-slate-400 text-xs line-clamp-2">
                            {feature.desc}
                          </p>
                        </div>
                      </div>
                    </SpotlightCard>
                  ))}
                </div>
                {/*
                <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 hover:border-red-500/30 transition-colors">
                  <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Verified Quality</h3>
                  <p className="text-gray-400 text-sm">OEM & aftermarket parts tested and verified for reliability and performance.</p>
                </div>

                <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 hover:border-red-500/30 transition-colors">
                  <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Fast Delivery</h3>
                  <p className="text-gray-400 text-sm">Quick local shipping and reliable global sourcing to get you back on the road.</p>
                </div>

                <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 hover:border-red-500/30 transition-colors">
                  <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Expert Support</h3>
                  <p className="text-gray-400 text-sm">Professional fitment advice and 24/7 customer assistance when you need it.</p>
                </div> */}
                {/* 
                <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 hover:border-red-500/30 transition-colors">
                  <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Easy Returns</h3>
                  <p className="text-gray-400 text-sm">Hassle-free 30-day returns and comprehensive warranty on all parts.</p>
                </div> */}
              </div>

              {/* Right: Stats + CTA */}
              <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-3xl p-8 lg:p-10">
                <h3 className="text-2xl font-bold text-white mb-6">
                  Trusted by Thousands of Vehicle Owners
                </h3>
                <p className="text-gray-400 mb-8 leading-relaxed">
                  With years of experience in the automotive industry, we've
                  built a reputation for excellence. Our commitment to quality
                  and customer satisfaction has made us a preferred choice for
                  car enthusiasts and everyday drivers alike.
                </p>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="text-center p-4 bg-gray-900/50 rounded-xl">
                    <div className="text-3xl font-bold text-white mb-1">
                      10k+
                    </div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">
                      Parts Sold
                    </div>
                  </div>
                  <div className="text-center p-4 bg-gray-900/50 rounded-xl">
                    <div className="text-3xl font-bold text-white mb-1">
                      4.9★
                    </div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">
                      Rating
                    </div>
                  </div>
                  <div className="text-center p-4 bg-gray-900/50 rounded-xl">
                    <div className="text-3xl font-bold text-white mb-1">
                      5k+
                    </div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">
                      Customers
                    </div>
                  </div>
                </div>

                {/* CTA buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href="/contact"
                    className="flex-1 text-center rounded-xl bg-red-600 hover:bg-red-700 px-6 py-3.5 font-semibold text-white transition-colors"
                  >
                    Get Support
                  </a>
                  <a
                    href="tel:+94770127459"
                    className="flex-1 text-center rounded-xl bg-gray-700/50 hover:bg-gray-700 border border-gray-600 px-6 py-3.5 font-semibold text-white transition-colors"
                  >
                    📞 +94 770 127459
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default Homepage;
