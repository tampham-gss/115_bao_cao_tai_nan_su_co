import { useMemo } from "react";

import { getAvailableYears } from "../data/mockData";
import {
  FILTER_AREA_FIELD_CLASS,
  FILTER_BAR_LAYOUT_CLASS,
  FILTER_MONTH_FIELD_CLASS,
  FILTER_YEAR_FIELD_CLASS,
} from "../styles/fieldStyles";
import type { ReportFilterState } from "../types";
import { AREA_OPTIONS, MONTH_OPTIONS } from "../types";
import { Card, CardContent, FilterField, FilterSelect } from "./ui";

type ReportFilterCardProps = {
  filter: ReportFilterState;
  onChange: (patch: Partial<ReportFilterState>) => void;
};

export default function ReportFilterCard({ filter, onChange }: ReportFilterCardProps) {
  const yearOptions = useMemo(
    () => getAvailableYears().map((year) => ({ id: String(year), label: String(year) })),
    []
  );

  const monthOptions = useMemo(
    () => MONTH_OPTIONS.map((item) => ({ id: String(item.id), label: item.label })),
    []
  );

  const areaOptions = useMemo(
    () => AREA_OPTIONS.map((item) => ({ id: item.id, label: item.label })),
    []
  );

  return (
    <Card>
      <CardContent>
        <div className={FILTER_BAR_LAYOUT_CLASS}>
          <FilterField label="Năm" className={FILTER_YEAR_FIELD_CLASS}>
            <FilterSelect
              aria-label="Năm"
              value={String(filter.year)}
              items={yearOptions}
              onChange={(year) => onChange({ year: Number(year) })}
            />
          </FilterField>

          <FilterField label="Tháng" className={FILTER_MONTH_FIELD_CLASS}>
            <FilterSelect
              aria-label="Tháng"
              value={String(filter.month)}
              items={monthOptions}
              onChange={(month) => onChange({ month: Number(month) })}
            />
          </FilterField>

          <FilterField label="Khu vực" className={FILTER_AREA_FIELD_CLASS}>
            <FilterSelect
              aria-label="Khu vực"
              value={filter.areaId}
              items={areaOptions}
              onChange={(areaId) => onChange({ areaId: areaId as ReportFilterState["areaId"] })}
            />
          </FilterField>
        </div>
      </CardContent>
    </Card>
  );
}
