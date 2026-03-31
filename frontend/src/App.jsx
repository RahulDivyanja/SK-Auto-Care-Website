import React from "react";
import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import Homepage from "./pages/Homepage";
import { Navbar } from "./components/Navbar";
import Footer from "./components/Footer";
import PartsFinder from "./pages/PartsFinder";
import Checkout from "./pages/Checkout";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";
import { Toaster } from "react-hot-toast";
import Dashboard from "./pages/admin/Dashboard";
import Login from "./pages/admin/Login";
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  const location = useLocation();
  const hideLayout =
    !location.pathname.startsWith("/checkout") &&
    !location.pathname.startsWith("/success") &&
    !location.pathname.startsWith("/cancel") &&
    !location.pathname.startsWith("/admin");
  return (
    <div className="min-h-screen flex flex-col liquid-shell">
      <Toaster position="top-right" />
      {hideLayout && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="brands/:brandName" element={<PartsFinder />} />
          <Route path="parts" element={<PartsFinder />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="success/" element={<PaymentSuccess />} />
          <Route path="cancel/" element={<PaymentCancel />} />
          <Route
            path="admin"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route path="login" element={<Login />} />
        </Routes>
      </main>
      {hideLayout && <Footer />}
    </div>
  );
};

export default App;
