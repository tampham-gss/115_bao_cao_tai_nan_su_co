import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { getCurrentMonth, getCurrentYear } from "../data/mockData";
import type { ReportFilterState } from "../types";

type ReportFilterContextValue = {
  filter: ReportFilterState;
  patchFilter: (patch: Partial<ReportFilterState>) => void;
};

const ReportFilterContext = createContext<ReportFilterContextValue | null>(null);

export function ReportFilterProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<ReportFilterState>({
    year: getCurrentYear(),
    month: getCurrentMonth(),
    areaId: "all",
  });

  const value = useMemo(
    () => ({
      filter,
      patchFilter: (patch: Partial<ReportFilterState>) => {
        setFilter((prev) => ({ ...prev, ...patch }));
      },
    }),
    [filter]
  );

  return <ReportFilterContext.Provider value={value}>{children}</ReportFilterContext.Provider>;
}

export function useReportFilter() {
  const context = useContext(ReportFilterContext);
  if (!context) {
    throw new Error("useReportFilter must be used within ReportFilterProvider");
  }
  return context;
}
