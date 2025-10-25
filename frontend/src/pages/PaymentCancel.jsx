import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const PaymentCancel = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");

  return (
    <div className="min-h-screen bg-gradient-to-r from-gray-900 to-gray-800 flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-8 text-center">
        {/* Icon */}
        <div
          className="mx-auto mb-4 h-16 w-16 rounded-full flex items-center justify-center shadow-inner"
          style={{ backgroundColor: "#fee2e2" }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            className="h-8 w-8 text-red-600"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-semibold text-red-700">
          Payment canceled
        </h1>

        {/* Message */}
        <p className="text-gray-600 mt-2">
          Your checkout was canceled. No charge was made. You can return to your
          cart and try again when you’re ready.
        </p>

        {/* Details */}
        <div className="mt-6 grid grid-cols-1 gap-3 text-sm">
          <div className="bg-gray-50 rounded-lg p-3 text-gray-700">
            <p className="font-medium">Status</p>
            <p className="text-red-600 font-semibold">Canceled</p>
          </div>
          {sessionId && (
            <div className="bg-gray-50 rounded-lg p-3 text-gray-700">
              <p className="font-medium">Session ID</p>
              <p className="font-mono text-xs break-all text-gray-600">
                {sessionId}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate("/")}
            className="px-5 py-2.5 rounded-lg bg-amber-500 text-white font-medium hover:bg-amber-600 transition"
          >
            Browse parts
          </button>
          <button
            onClick={() => navigate("/checkout")}
            className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
          >
            Return to checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancel;
