// ...existing code...
import { useState, useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom"; // changed: import NavLink
import logo from "../assets/Logo2.png";
import { TiShoppingCart, TiThMenu } from "react-icons/ti";
import { PiPhoneCallDuotone } from "react-icons/pi";
import { IoIosCloseCircle } from "react-icons/io";
import { FaWhatsapp } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  // const [searchOpen, setSearchOpen] = useState(false);
  const [showHeader, setShowHeader] = useState(true);
  const lastScrollY = useRef(0);

  // Determine if we are on the homepage
  const showCart = location.pathname == "/payment/cart";

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > lastScrollY.current) {
        // Scrolling down → hide header
        setShowHeader(false);
      } else {
        // Scrolling up → show header
        setShowHeader(true);
      }
      lastScrollY.current = window.scrollY;
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navClass = ({ isActive }) =>
    `transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded ${
      isActive
        ? "text-red-400 font-bold border-b-2 border-red-400"
        : "text-white font-bold hover:text-red-700"
    }`;

  const baseAnchorClass =
    "text-white font-bold hover:text-red-700 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded ";
  const phone = "+971547530870";

  return (
    <header
      className={`fixed bg-gray-950/70 backdrop-blur supports-[backdrop-filter]:backdrop-blur top-0 left-0 w-full z-50 border-b border-white/10 ${
        showHeader ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between px-4 py-2 lg:px-10">
        {/* Left: logo + nav (nav placed next to logo) */}
        <div className="flex items-center md:space-x-8 lg:space-x-60">
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="SK Auto Care"
              className="h-8 md:h-10 lg:h-12 px-0 md:px-4 w-auto object-contain"
            />
          </Link>

          <nav
            className="hidden md:flex items-center space-x-6 md:space-x-8 lg:space-x-12 text-base lg:text-lg md:ml-6 lg:ml-40"
            role="navigation"
            aria-label="Primary"
          >
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>
            <a href="/#brands" className={baseAnchorClass}>
              Brands
            </a>
            <a href="#footer" className={baseAnchorClass}>
              About Us
            </a>
            <a href="#footer" className={baseAnchorClass}>
              Contact
            </a>
          </nav>
        </div>

        {/* Center: search (visible on sm+)
        <div className="hidden sm:flex flex-1 justify-end px-4">
          <form className="w-full max-w-md">
            <label htmlFor="site-search" className="sr-only">
              Search
            </label>
            <div className="relative">
              <input
                id="site-search"
                type="search"
                placeholder="Search parts, brands..."
                className="w-full bg-gray-700 text-white bold placeholder-gray-400 rounded-full px-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white p-1"
              >
                <FiSearch />
              </button>
            </div>
          </form>
        </div> */}

        {/* Right: cart, search (mobile), menu */}
        <div className="flex items-center space-x-4 md:space-x-6 bg-gray-700/70 px-2 py-1 md:px-3 md:py-2 rounded-3xl ml-2">
          {/* on mobile show search icon */}
          {/* <button
            className="text-white text-2xl hidden"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Toggle search"
          >
            <FiSearch />
          </button> */}
          <span className="relative inline-flex rounded-full p-[3px] bg-[conic-gradient(at_50%_50%,#ff1744_0%,#ff9100_20%,#ffd600_40%,#00e5ff_60%,#7c4dff_80%,#ff1744_100%)] animate-gradient-x [background-size:300%_300%] transition-all duration-300 hover:brightness-110 hover:saturate-150 hover:drop-shadow-[0_0_18px_rgba(255,23,68,0.55)] focus-within:drop-shadow-[0_0_22px_rgba(255,145,0,0.55)]">
            <a
              href={`tel:${phone}`}
              className="inline-flex items-center transition-colors duration-300 ease-in-out backdrop-blur-lg bg-red-600/90 hover:bg-red-700/95 text-white px-3 py-1.5 rounded-full text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              aria-label={`Call us at ${phone}`}
            >
              <span className="hidden sm:flex mr-1">Call Now</span>
              <PiPhoneCallDuotone className="text-white font-bold text-[18px] md:text-[20px]" />
            </a>
          </span>
          <a
            href="https://wa.me/971547530870"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white font-bold text-[18px] md:text-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
          >
            <FaWhatsapp />
          </a>
          {showCart && (
            <Link to="/cart" className="text-white text-[20px]">
              <TiShoppingCart />
            </Link>
          )}

          <button
            className="text-2xl text-gray-200 p-2 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
            aria-controls="mobile-menu"
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <IoIosCloseCircle className="text-2xl text-white animate-pulse" />
            ) : (
              <TiThMenu className="text-2xl text-white " />
            )}
          </button>
        </div>
      </div>

      {/* Mobile search panel (below header) */}
      {/* {searchOpen && (
        <div className="md:hidden bg-gray-900 border-t">
          <div className="container mx-auto px-4 py-2">
            <form>
              <label htmlFor="mobile-search" className="sr-only">
                Search
              </label>
              <div className="relative">
                <input
                  id="mobile-search"
                  type="search"
                  placeholder="Search parts, brands..."
                  className="w-full bg-gray-800 text-white placeholder-gray-400 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white p-1"
                >
                  <FiSearch />
                </button>
              </div>
            </form>
          </div>
        </div>
      )} */}

      {/* Mobile Dropdown */}
      {isOpen && (
        <nav
          id="mobile-menu"
          className="md:hidden bg-gray-800 border-t shadow-md"
          role="navigation"
          aria-label="Mobile Primary"
        >
          <ul className="flex flex-col items-center py-4 space-y-4 text-white font-medium">
            <li>
              <NavLink
                to="/"
                end
                onClick={() => setIsOpen(false)}
                className={navClass}
              >
                Home
              </NavLink>
            </li>
            <li>
              <a
                href="/#brands"
                onClick={() => setIsOpen(false)}
                className={baseAnchorClass}
              >
                Brands
              </a>
            </li>
            <li>
              <a
                href="/#footer"
                onClick={() => setIsOpen(false)}
                className={baseAnchorClass}
              >
                About Us
              </a>
            </li>
            <li>
              <a
                href="/#footer"
                onClick={() => setIsOpen(false)}
                className={baseAnchorClass}
              >
                Contact
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
};
