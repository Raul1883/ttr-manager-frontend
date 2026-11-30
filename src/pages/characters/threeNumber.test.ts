import { describe, expect, it } from "vitest";
import { calcDerivedValues } from "./threeNumber";

describe("calcDerivedValues", () => {
  it("возвращает пустые строки для незаполненного значения", () => {
    expect(calcDerivedValues(undefined)).toEqual({ half: "", fifth: "" });
    expect(calcDerivedValues(null)).toEqual({ half: "", fifth: "" });
    expect(calcDerivedValues("")).toEqual({ half: "", fifth: "" });
    expect(calcDerivedValues("   ")).toEqual({ half: "", fifth: "" });
  });

  it("не принимает нечисловые, дробные и отрицательные значения", () => {
    expect(calcDerivedValues("abc")).toEqual({ half: "", fifth: "" });
    expect(calcDerivedValues("-5")).toEqual({ half: "", fifth: "" });
    expect(calcDerivedValues("4.5")).toEqual({ half: "", fifth: "" });
    expect(calcDerivedValues(-5)).toEqual({ half: "", fifth: "" });
    expect(calcDerivedValues(Number.NaN)).toEqual({ half: "", fifth: "" });
  });

  it("вычисляет 1/2 и 1/5 с округлением вниз", () => {
    expect(calcDerivedValues("45")).toEqual({ half: "22", fifth: "9" });
    expect(calcDerivedValues("99")).toEqual({ half: "49", fifth: "19" });
    expect(calcDerivedValues("1")).toEqual({ half: "0", fifth: "0" });
    expect(calcDerivedValues("05")).toEqual({ half: "2", fifth: "1" });
  });

  it("принимает число и игнорирует пробелы вокруг строки", () => {
    expect(calcDerivedValues(30)).toEqual({ half: "15", fifth: "6" });
    expect(calcDerivedValues(" 30 ")).toEqual({ half: "15", fifth: "6" });
  });
});
