export function getAvailableYears(): number[] {
  return [2026, 2025, 2024];
}

export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export function getCurrentMonth(): number {
  return new Date().getMonth() + 1;
}
