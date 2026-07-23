import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { IconType } from "react-icons";
import { LuArrowDown, LuArrowUp, LuMinus } from "react-icons/lu";

import {
  FILTER_CONTROL_HEIGHT_CLASS,
  FILTER_CONTROL_TRIGGER_CLASS,
  SELECT_TRIGGER_BORDER_CLASS,
} from "../styles/fieldStyles";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type FilterFieldProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

export function FilterField({ label, children, className }: FilterFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label className="text-xs font-medium text-gray-600">{label}</label>
      {children}
    </div>
  );
}

type FilterSelectProps = {
  value: string;
  onChange: (value: string) => void;
  items: { id: string; label: string }[];
  className?: string;
  "aria-label": string;
};

const selectClass = cn(FILTER_CONTROL_TRIGGER_CLASS, SELECT_TRIGGER_BORDER_CLASS, "px-3");

export function FilterSelect({
  value,
  onChange,
  items,
  className,
  "aria-label": ariaLabel,
}: FilterSelectProps) {
  return (
    <select
      aria-label={ariaLabel}
      className={cn(selectClass, className ?? "w-full")}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.label}
        </option>
      ))}
    </select>
  );
}

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  if (action) {
    return (
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">{children}</h1>
        {action}
      </header>
    );
  }

  return <h1 className="shrink-0 text-2xl font-bold text-gray-900">{children}</h1>;
}

export function FeaturePageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-gray-50 p-4">
      <div className="mx-auto flex min-h-0 w-full max-w-full flex-1 flex-col gap-4">{children}</div>
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-md border border-gray-200 bg-white", className)}>{children}</section>
  );
}

export function CardContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-3 p-4", className)}>{children}</div>;
}

export type ComparisonTone = "good" | "bad" | "neutral";

export function getComparisonTone(
  percent: number | null,
  invertColors = false
): ComparisonTone {
  if (percent === null || percent === 0) return "neutral";
  const isIncrease = percent > 0;
  const isGood = invertColors ? isIncrease : !isIncrease;
  return isGood ? "good" : "bad";
}

type ComparisonBadgeProps = {
  label: string;
  percent: number | null;
  invertColors?: boolean;
};

export function ComparisonBadge({ label, percent, invertColors = false }: ComparisonBadgeProps) {
  const tone = getComparisonTone(percent, invertColors);
  const Icon = percent === null || percent === 0 ? LuMinus : percent > 0 ? LuArrowUp : LuArrowDown;
  const display = percent === null ? "N/A" : `${Math.abs(percent)}%`;

  const toneClass =
    tone === "good"
      ? "text-emerald-700 bg-emerald-50"
      : tone === "bad"
        ? "text-red-700 bg-red-50"
        : "text-gray-600 bg-gray-100";

  return (
    <span className={cn("inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium", toneClass)}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden />
      {label ? <span>{label}</span> : null}
      <span className="tabular-nums">{display}</span>
    </span>
  );
}

export type KpiItem = {
  key: string;
  label: string;
  value: string | number;
  icon: IconType;
  valueClass?: string;
  iconClass?: string;
  hint?: string;
  yoyPercent?: number | null;
  targetPercent?: number | null;
  invertColors?: boolean;
};

const KPI_CARD_SHELL = "h-full w-full gap-0 rounded-md border border-gray-200 bg-white p-0 shadow-none";

function kpiGridColumnsClass(itemCount: number): string {
  const columns: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    5: "grid-cols-5",
  };
  return columns[itemCount] ?? "grid-cols-2 lg:grid-cols-4";
}

export function KpiCardsGrid({ items, className }: { items: KpiItem[]; className?: string }) {
  return (
    <div className={cn("grid w-full items-stretch gap-3", kpiGridColumnsClass(items.length), className)}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.key} className={KPI_CARD_SHELL}>
            <div className="flex flex-1 justify-center gap-2 px-3 py-2.5">
              <div className="flex w-full items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-600">{item.label}</p>
                  <p
                    className={cn(
                      "mt-0.5 leading-tight font-bold tabular-nums",
                      item.valueClass?.includes("text-base") ? "text-base" : "text-lg",
                      item.valueClass ?? "text-gray-900"
                    )}
                  >
                    {item.value}
                  </p>
                  {item.hint ? <p className="mt-0.5 text-xs text-gray-500">{item.hint}</p> : null}
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {item.yoyPercent !== undefined ? (
                      <ComparisonBadge
                        label="Cùng kỳ"
                        percent={item.yoyPercent}
                        invertColors={item.invertColors}
                      />
                    ) : null}
                    {item.targetPercent !== undefined ? (
                      <ComparisonBadge
                        label="Target"
                        percent={item.targetPercent !== null ? item.targetPercent - 100 : null}
                        invertColors={item.invertColors}
                      />
                    ) : null}
                  </div>
                </div>
                <Icon className={cn("h-5 w-5 shrink-0", item.iconClass ?? "text-blue-600")} aria-hidden />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        FILTER_CONTROL_HEIGHT_CLASS,
        "inline-flex items-center justify-center rounded-md border border-solid border-blue-600 bg-blue-600 px-3 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    >
      {children}
    </button>
  );
}

export function OutlineButton({
  children,
  onClick,
  disabled,
  className,
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        FILTER_CONTROL_HEIGHT_CLASS,
        "inline-flex items-center justify-center rounded-md border border-solid border-gray-300 bg-white px-3 text-sm font-medium text-gray-700 shadow-sm hover:border-gray-400 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
