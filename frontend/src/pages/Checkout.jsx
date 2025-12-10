import React, { useState, useEffect, useMemo } from "react";
import { toast } from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import { TermsContent } from "../components/Terms";
import { PoliciesContent } from "../components/Policies";
import API from "../services/api";
import LazyImage from "../components/LazyImage";

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");

  const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

  const stripePromise = useMemo(() => {
    return stripePublishableKey ? loadStripe(stripePublishableKey) : null;
  }, [stripePublishableKey]);

  const product = useMemo(
    () => location.state?.product || {},
    [location.state]
  );
  const unitPrice = Number(product?.price || 0);
  const total = useMemo(() => unitPrice * quantity, [unitPrice, quantity]);

  const handlePayment = async (e) => {
    e.preventDefault();

    // Prevent multiple submissions while redirecting to Stripe
    if (isSubmitting) return;

    if (!stripePromise) {
      console.error(
        "Stripe publishable key is not set. Set VITE_STRIPE_PUBLISHABLE_KEY in your .env"
      );
      toast.error("Payment is not configured. Contact the site administrator.");
      return;
    }

    try {
      setIsSubmitting(true);

      // 1) Create Stripe session
      const apiRes = await API.post("/payments/create-checkout-session", {
        product,
        quantity,
      });
      const session = apiRes.data;

      if (!session || !session.id || !session.url) {
        console.error("Invalid session response", session);
        toast.error("Unable to start payment. Please try again later.");
        setIsSubmitting(false);
        return;
      }

      // 2) Create order linked to the Stripe session
      const orderPayload = {
        userName: fullName,
        userEmail: email,
        address,
        mobile: mobileNumber,
        productList: [
          {
            productId: product.id || product._id,
            name: product.name,
            price: Number(product.price) || 0,
            quantity,
          },
        ],
        totalAmount: Number((unitPrice * quantity).toFixed(2)),
        stripeSessionId: session.id,
      };
      const orderRes = await API.post("/orders/place-order", orderPayload);
      const Order = orderRes.data;
      const orderId = Order._id || Order.id || Order.orderId;
      if (orderId) sessionStorage.setItem("lastOrderId", String(orderId));

      // 3) Redirect to Stripe Checkout
      window.location.href = session.url;
      return;
    } catch (err) {
      console.error("Failed to create checkout session", err);
      toast.error("Unable to start payment. Please try again later.");
      setIsSubmitting(false);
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
        <div className="order-2 p-8 flex flex-col justify-between">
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
                  onChange={(e) => setFullName(e.target.value)}
                  value={fullName}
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
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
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
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div className="flex flex-row m-auto gap-5 mt-4 items-center justify-start">
                <label className="block text-gray-700 mb-1 font-medium">
                  Quantity:
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(e) => {
                    const v = parseInt(e.target.value || "1", 10);
                    setQuantity(
                      Number.isFinite(v) && v > 0 ? Math.min(v, 100) : 1
                    );
                  }}
                  className="w-24 border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              {/* Terms and Conditions */}
              <div className="flex items-center text-sm text-gray-600 gap-2 mb-[-0.3rem] mt-2 py-3">
                <input type="checkbox" required />
                <span>
                  I agree to the{" "}
                  <Popup
                    modal
                    nested
                    trigger={
                      <button
                        type="button"
                        className="underline text-amber-600"
                      >
                        Terms and Conditions
                      </button>
                    }
                  >
                    {(close) => (
                      <div className="bg-white rounded-lg max-w-3xl w-full p-6 relative">
                        <button
                          onClick={close}
                          className="absolute right-6 top-6 text-gray-500 hover:text-gray-700 text-xl"
                          aria-label="Close"
                        >
                          ×
                        </button>
                        <h2 className="text-2xl font-semibold mb-4">
                          Terms and Conditions
                        </h2>
                        <div className="overflow-y-auto max-h-[60vh] px-1">
                          <TermsContent />
                        </div>
                        <div className="mt-4 flex justify-end">
                          <button
                            onClick={close}
                            className="px-4 py-2 bg-amber-500 text-white rounded hover:bg-amber-600"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    )}
                  </Popup>{" "}
                  and{" "}
                  <Popup
                    modal
                    nested
                    trigger={
                      <button
                        type="button"
                        className="underline text-amber-600"
                      >
                        Privacy Policy
                      </button>
                    }
                  >
                    {(close) => (
                      <div className="bg-white rounded-lg max-w-xl p-6">
                        <button
                          onClick={close}
                          className="float-right text-gray-500 hover:text-gray-700"
                        >
                          ×
                        </button>
                        <h2 className="text-xl font-bold mb-4">
                          Privacy Policy
                        </h2>
                        <div className="text-sm text-gray-700 max-h-72 overflow-y-auto">
                          <PoliciesContent />
                        </div>
                      </div>
                    )}
                  </Popup>
                  . <span className="text-red-500">*</span>
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="w-full mt-4 bg-amber-500 hover:bg-amber-600 disabled:hover:bg-amber-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2 rounded-lg transition"
              >
                {isSubmitting ? "Processing…" : "Proceed to Payment"}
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
        <div className="order-1 bg-gray-100 p-8 flex flex-col justify-center items-center border-l border-gray-300">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">
            Product Summary
          </h3>

          <div className="w-full max-w-sm">
            <div className="relative bg-white rounded-lg overflow-hidden">
              <img
                src={images[imgIndex]}
                alt={product.name || "product image"}
                decoding="async"
                fetchPriority="high"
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
                    <LazyImage
                      src={src}
                      alt={`thumb-${idx}`}
                      sizes="64px"
                      className="w-full h-full object-cover"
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
            <div className="text-lg font-semibold">Total: ${total}</div>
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
              {/* <p className="text-sm text-gray-600">
                <strong>SKU:</strong> {product.code ?? product.sku ?? "—"}
              </p> */}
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
