import { Outlet } from "react-router-dom";

import { ReportFilterProvider } from "../context/ReportFilterContext";
import { ROUTE_TITLES } from "../routes";
import { FeaturePageShell, PageTitle } from "../components/ui";

export default function ReportLayout() {
  const pageTitle = ROUTE_TITLES["/"];

  return (
    <ReportFilterProvider>
      <FeaturePageShell>
        <PageTitle>{pageTitle}</PageTitle>
        <Outlet />
      </FeaturePageShell>
    </ReportFilterProvider>
  );
}
