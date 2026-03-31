import { useState, useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import logo from "../assets/Logo2.png";
import { TiShoppingCart, TiThMenu } from "react-icons/ti";
import { PiPhoneCallDuotone } from "react-icons/pi";
import { IoIosCloseCircle } from "react-icons/io";
import { FaWhatsapp } from "react-icons/fa";

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showHeader, setShowHeader] = useState(true);
  const lastScrollY = useRef(0);

  const showCart = location.pathname == "/payment/cart";

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > lastScrollY.current) {
        setShowHeader(false);
      } else {
        setShowHeader(true);
      }
      lastScrollY.current = window.scrollY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navClass = ({ isActive }) =>
    `transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 rounded ${
      isActive
        ? "text-cyan-200 font-bold border-b-2 border-cyan-200"
        : "text-cyan-50 font-bold hover:text-cyan-200"
    }`;

  const baseAnchorClass =
    "text-cyan-50 font-bold hover:text-cyan-200 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 rounded";

  const phone = "+971547530870";

  return (
    <header
      className={`fixed glass-surface top-0 left-0 w-full z-50 border-b border-cyan-100/20 ${
        showHeader ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between px-4 py-2 lg:px-10">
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

        <div className="flex items-center space-x-4 md:space-x-6 glass-surface-soft px-2 py-1 md:px-3 md:py-2 rounded-3xl ml-2">
          <span className="relative inline-flex rounded-full p-[3px] bg-[conic-gradient(at_50%_50%,#0ea5e9_0%,#06b6d4_26%,#14b8a6_52%,#22c55e_76%,#0ea5e9_100%)] animate-gradient-x [background-size:300%_300%] transition-all duration-300 hover:brightness-110 hover:saturate-150">
            <a
              href={`tel:${phone}`}
              className="inline-flex items-center transition-colors duration-300 ease-in-out backdrop-blur-lg bg-cyan-500/85 hover:bg-cyan-400/90 text-slate-950 px-3 py-1.5 rounded-full text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100"
              aria-label={`Call us at ${phone}`}
            >
              <span className="hidden sm:flex mr-1">Call Now</span>
              <PiPhoneCallDuotone className="text-slate-950 font-bold text-[18px] md:text-[20px]" />
            </a>
          </span>

          <a
            href="https://wa.me/971547530870"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-100 font-bold text-[18px] md:text-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100 rounded"
          >
            <FaWhatsapp />
          </a>

          {showCart && (
            <Link to="/cart" className="text-cyan-100 text-[20px]">
              <TiShoppingCart />
            </Link>
          )}

          <button
            className="text-2xl text-cyan-100 p-2 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100 rounded"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
            aria-controls="mobile-menu"
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <IoIosCloseCircle className="text-2xl text-cyan-50" />
            ) : (
              <TiThMenu className="text-2xl text-cyan-50" />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        <nav
          id="mobile-menu"
          className="md:hidden glass-surface border-t border-cyan-100/20 shadow-md"
          role="navigation"
          aria-label="Mobile Primary"
        >
          <ul className="flex flex-col items-center py-4 space-y-4 text-cyan-50 font-medium">
            <li>
              <NavLink to="/" end onClick={() => setIsOpen(false)} className={navClass}>
                Home
              </NavLink>
            </li>
            <li>
              <a href="/#brands" onClick={() => setIsOpen(false)} className={baseAnchorClass}>
                Brands
              </a>
            </li>
            <li>
              <a href="/#footer" onClick={() => setIsOpen(false)} className={baseAnchorClass}>
                About Us
              </a>
            </li>
            <li>
              <a href="/#footer" onClick={() => setIsOpen(false)} className={baseAnchorClass}>
                Contact
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
};
