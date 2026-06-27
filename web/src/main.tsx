import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { UserProvider } from "./hooks/useUser";
import { AddPage } from "./pages/AddPage";
import { HomePage } from "./pages/HomePage";
import { PhotoPage } from "./pages/PhotoPage";
import { ScanPage } from "./pages/ScanPage";
import "./styles/global.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <UserProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="skanna" element={<ScanPage />} />
            <Route path="lagg-till" element={<AddPage />} />
            <Route path="foto" element={<PhotoPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </UserProvider>
  </StrictMode>,
);
