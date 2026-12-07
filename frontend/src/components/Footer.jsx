import React from "react";
import { Link } from "react-router-dom";
import logo from "../assets/Logo2.png";
import { AiFillTikTok } from "react-icons/ai";
import { FaFacebook, FaWhatsapp } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

const Footer = () => {
  return (
    <footer
      id="footer"
      className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-t border-slate-200 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand & Socials */}
          <div className="flex flex-col items-start gap-4">
            <img
              src={logo}
              alt="SK Auto Care Logo"
              className="h-10 w-auto object-contain rounded-md bg-slate-900 dark:bg-transparent px-2 py-1 dark:p-0"
            />
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Quality OEM and aftermarket auto parts with fast delivery and dependable customer support.
            </p>
            <div className="flex items-center gap-3 text-xl text-slate-500 dark:text-slate-400">
              <a
                href="https://www.tiktok.com/@skautocare"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="hover:text-red-600 dark:hover:text-red-400 transition-colors"
              >
                <AiFillTikTok />
              </a>
              <a
                href="https://www.facebook.com/skautocare"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="hover:text-red-600 dark:hover:text-red-400 transition-colors"
              >
                <FaFacebook />
              </a>
              <a
                href="mailto:info@skautocare.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Email"
                className="hover:text-red-600 dark:hover:text-red-400 transition-colors"
              >
                <MdEmail />
              </a>
              <a
                href="https://wa.me/971547530870"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                <FaWhatsapp />
              </a>
            </div>
          </div>

          {/* Customer Services */}
          <div className="flex flex-col items-start gap-2">
            <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
              Customer Services
            </h4>
            <a
              href="https://www.facebook.com/skautocare"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              FAQs
            </a>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Shipping &amp; Delivery
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Warranty Policy
            </span>
          </div>

          {/* Popular Categories */}
          <div className="flex flex-col items-start gap-2">
            <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
              Popular Categories
            </h4>
            <Link
              to="/parts?category=Engines+%26+Components"
              className="text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              Engine Parts
            </Link>
            <Link
              to="/parts?category=Brake+System"
              className="text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              Brake Systems
            </Link>
            <Link
              to="/parts?category=Wheels"
              className="text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              Tires &amp; Wheels
            </Link>
            <Link
              to="/parts?category=Interior+%26+Accessories"
              className="text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              Accessories
            </Link>
          </div>

          {/* Contact Us */}
          <div className="flex flex-col items-start gap-2">
            <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
              Contact Us
            </h4>
            <a
              href="tel:+971547530870"
              className="text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              +971 54 753 0870
            </a>
            <a
              href="https://wa.me/971547530870"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              WhatsApp Support
            </a>
            <a
              href="mailto:info@skautocare.com"
              className="text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              info@skautocare.com
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
          &copy; {new Date().getFullYear()} SK Auto Care. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
