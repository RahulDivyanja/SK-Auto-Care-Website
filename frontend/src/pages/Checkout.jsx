import React, { useState, useEffect, useMemo } from "react";
import { toast } from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import API from "../services/api";

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
  console.log(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
  const stripePromise = useMemo(() => {
    return stripePublishableKey ? loadStripe(stripePublishableKey) : null;
  }, [stripePublishableKey]);

  const product = useMemo(
    () => location.state?.product || {},
    [location.state]
  );

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!stripePromise) {
      // Developer-friendly fallback when the key is missing.
      console.error(
        "Stripe publishable key is not set. Set VITE_STRIPE_PUBLISHABLE_KEY in your .env"
      );
      toast.error("Payment is not configured. Contact the site administrator.");
      return;
    }

    // NOTE: stripe.redirectToCheckout was removed — use session.url returned by the server.
    try {
      const apiRes = await API.post("/payments/create-checkout-session", {
        product,
      });
      const session = apiRes.data;

      if (session && session.url) {
        // navigate browser directly to Stripe Checkout page
        window.location.href = session.url;
        return;
      }

      console.error("Invalid session response", session);
      toast.error("Unable to start payment. Please try again later.");
    } catch (err) {
      console.error("Failed to create checkout session", err);
      toast.error("Unable to start payment. Please try again later.");
      return;
    }
  };

  const [imgIndex, setImgIndex] = useState(0);

  // normalize images array and reset index when product changes
  const images =
    Array.isArray(product.images) && product.images.length
      ? product.images
      : product.image
      ? [product.image]
      : ["/placeholder.png"];

  useEffect(() => {
    setImgIndex(0);
  }, [product]);

  const prevImage = () =>
    setImgIndex((i) => (i - 1 + images.length) % images.length);
  const nextImage = () => setImgIndex((i) => (i + 1) % images.length);
  const handleBack = () => navigate(-1);

  if (!product || Object.keys(product).length === 0) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-900">
        <h2 className="text-2xl font-bold text-white">
          No product data available for checkout.
        </h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-gray-900 to-gray-800 flex items-center justify-center p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-2xl shadow-2xl w-full max-w-6xl overflow-hidden">
        {/* Left Side - User Details Form */}
        <div className="p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Delivery Details
            </h2>

            <form onSubmit={handlePayment} className="space-y-5">
              <div>
                <label className="block text-gray-700 mb-1 font-medium">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-1 font-medium">
                  Address
                </label>
                <textarea
                  rows="3"
                  placeholder="Enter delivery address"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required
                ></textarea>
              </div>

              <div>
                <label className="block text-gray-700 mb-1 font-medium">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +971 50 123 4567"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-medium">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="e.g. example@example.com"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2 rounded-lg transition"
              >
                Proceed to Payment
              </button>
            </form>
          </div>

          <button
            onClick={handleBack}
            className="mt-8 text-sm text-gray-600 hover:text-amber-500 underline"
          >
            ← Back to Products
          </button>
        </div>

        {/* Right Side - Product Details */}
        <div className="bg-gray-100 p-8 flex flex-col justify-center items-center border-l border-gray-300">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">
            Product Summary
          </h3>

          <div className="w-full max-w-sm">
            <div className="relative bg-white rounded-lg overflow-hidden">
              <img
                src={images[imgIndex]}
                alt={product.name || "product image"}
                className="w-auto h-40 object-contain bg-white max-h-96 mx-auto"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder.png";
                }}
              />

              {/* Left / Right arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 text-black p-2 rounded-full hover:bg-black/60 z-20"
                  >
                    ‹
                  </button>
                  <button
                    onClick={nextImage}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60"
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 justify-center">
                {images.map((src, idx) => (
                  <button
                    key={idx}
                    onClick={() => setImgIndex(idx)}
                    className={`w-16 h-16 rounded overflow-hidden border ${
                      idx === imgIndex
                        ? "border-amber-500 ring-2 ring-amber-200"
                        : "border-gray-300"
                    }`}
                  >
                    <img
                      src={src}
                      alt={`thumb-${idx}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.png";
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 text-center">
            <p className="text-lg text-gray-700 font-bold">{product.name}</p>

            <p className="text-md text-gray-700 ">
              {product.description ?? "No description available."}
            </p>
            <p className="text-amber-600 text-2xl font-bold mt-2">
              ${product.price}
            </p>
            <hr className="my-3" />

            <div className="mt-4 text-left max-w-md">
              <p className="text-sm text-gray-600">
                <strong>Brand:</strong>{" "}
                {product.brand?.name ?? product.brand ?? "—"}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Model:</strong> {product.model ?? "—"}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Category:</strong>{" "}
                {product.category?.name ?? product.category ?? "—"}
              </p>
              <p className="text-sm text-gray-600">
                <strong>SKU:</strong> {product.code ?? product.sku ?? "—"}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Stock:</strong>{" "}
                {product.stock != null ? product.stock : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
