export type DerivedValues = {
  half: string;
  fifth: string;
};

const EMPTY: DerivedValues = { half: "", fifth: "" };

/**
 * 1/2 и 1/5 от значения характеристики или навыка (округление вниз).
 * Возвращает пустые строки для незаполненного или некорректного значения,
 * чтобы лист не показывал нули там, где игрок ещё ничего не вписал.
 */
export function calcDerivedValues(raw: unknown): DerivedValues {
  let value: number;

  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw < 0) return EMPTY;
    value = Math.floor(raw);
  } else if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) return EMPTY;
    value = Number(trimmed);
  } else {
    return EMPTY;
  }

  return {
    half: String(Math.floor(value / 2)),
    fifth: String(Math.floor(value / 5)),
  };
}
