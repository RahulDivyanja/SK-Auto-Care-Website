import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [paid, setPaid] = useState(false);
  const [details, setDetails] = useState({
    amount_total: null,
    currency: null,
    sessionId: null,
  });

  useEffect(() => {
    (async () => {
      const session_id = params.get("session_id");
      // const orderId = sessionStorage.getItem("lastOrderId");

      if (!session_id) {
        toast.error("Missing session id");
        setLoading(false);
        return;
      }

      try {
        // 1) Verify with backend (server talks to Stripe)
        const { data } = await API.get("/payments/verify", {
          params: { session_id },
        });

        setPaid(Boolean(data?.paid));
        setDetails({
          amount_total: data?.amount_total ?? null,
          currency: data?.currency ?? null,
          sessionId: data?.id ?? session_id,
        });

        // 2) If paid and we have an order id, mark as paid
        // if (data?.paid && orderId) {
        //   await API.patch(`/orders/${orderId}`, { paymentStatus: "paid" });
        // }

        // optional: clear stored id after update
        sessionStorage.removeItem("lastOrderId");
      } catch (err) {
        console.error("Verification failed:", err);
        toast.error("Unable to verify payment");
      } finally {
        setLoading(false);
      }
    })();
  }, [params]);

  if (loading)
    return (
      <div className="min-h-screen bg-gradient-to-r from-gray-900 to-gray-800 flex items-center justify-center p-6">
        <div className="flex flex-col items-center text-white/90">
          <div className="h-10 w-10 rounded-full border-4 border-amber-500 border-t-transparent animate-spin mb-4" />
          <p className="text-base">Verifying payment…</p>
        </div>
      </div>
    );

  const amountDisplay =
    details.amount_total != null
      ? (details.amount_total / 100).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : null;

  return (
    <div className="min-h-screen bg-gradient-to-r from-gray-900 to-gray-800 flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-8 text-center">
        {/* Icon */}
        <div
          className="mx-auto mb-4 h-16 w-16 rounded-full flex items-center justify-center shadow-inner"
          style={{ backgroundColor: paid ? "#dcfce7" : "#fee2e2" }}
        >
          {paid ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              className="h-8 w-8 text-green-600"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : (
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
          )}
        </div>

        {/* Title */}
        <h1
          className={`text-2xl font-semibold ${
            paid ? "text-green-700" : "text-red-700"
          }`}
        >
          {paid ? "Payment successful" : "Payment not completed"}
        </h1>

        {/* Message */}
        <p className="text-gray-600 mt-2">
          {paid
            ? "Thank you for your purchase. A confirmation has been recorded."
            : "We couldn't confirm your payment. You can try again or contact support."}
        </p>

        {/* Details */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-50 rounded-lg p-3 text-gray-700">
            <p className="font-medium">Status</p>
            <p
              className={
                paid
                  ? "text-green-600 font-semibold"
                  : "text-red-600 font-semibold"
              }
            >
              {paid ? "Paid" : "Not paid"}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 text-gray-700">
            <p className="font-medium">Amount</p>
            <p className="font-semibold">
              {amountDisplay != null
                ? `${amountDisplay} ${String(
                    details.currency || ""
                  ).toUpperCase()}`
                : "—"}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 text-gray-700 sm:col-span-2">
            <p className="font-medium">Session ID</p>
            <p className="font-mono text-xs break-all text-gray-600">
              {details.sessionId || "—"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate("/")}
            className="px-5 py-2.5 rounded-lg bg-amber-500 text-white font-medium hover:bg-amber-600 transition"
          >
            Browse parts
          </button>
          {!paid && (
            <button
              onClick={() => navigate("/checkout")}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
            >
              Try payment again
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
