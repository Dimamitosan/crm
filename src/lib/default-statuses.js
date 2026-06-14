export const DEFAULT_STATUS_NAMES = [
  "Не начато",
  "Выполняется",
  "Завершено",
];

export function buildDefaultStatuses(storeId) {
  return DEFAULT_STATUS_NAMES.map((name) => ({
    name,
    storeId,
  }));
}