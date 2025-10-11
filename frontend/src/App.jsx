import React from "react";
import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import Homepage from "./pages/Homepage";
import { Navbar } from "./components/Navbar";
import Footer from "./components/Footer";
import PartsFinder from "./pages/PartsFinder";
import Checkout from "./pages/Checkout";
import { Toaster } from "react-hot-toast";

const App = () => {
  const location = useLocation();
  const hideLayout = !location.pathname.startsWith("/checkout");
  return (
    <div className="min-h-screen flex flex-col">
      <Toaster position="top-right" />
      {hideLayout && <Navbar />}
      <main className="flex-1 ">
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="brands/:brandName" element={<PartsFinder />} />
          <Route path="checkout" element={<Checkout />} />
        </Routes>
      </main>
      {hideLayout && <Footer />}
    </div>
  );
};

export default App;
