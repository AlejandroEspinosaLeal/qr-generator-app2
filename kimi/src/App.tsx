import { Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import QRDetail from "@/pages/QRDetail";
import ApiDocs from "@/pages/ApiDocs";
import RedirectPage from "@/pages/RedirectPage";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/qr/:id" element={<QRDetail />} />
        <Route path="/api-docs" element={<ApiDocs />} />
        <Route path="/r/:slug" element={<RedirectPage />} />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
