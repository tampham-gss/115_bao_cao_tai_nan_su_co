import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import ReportLayout from "./layouts/ReportLayout";
import AccidentReportPage from "./pages/AccidentReportPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ReportLayout />}>
          <Route index element={<AccidentReportPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}