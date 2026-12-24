import i18n from "i18next";
import { formatPrice } from "./formatPrice";
import { formatMeasure, formatNumber } from "./formatters";

/** Figures use narrow and non-breaking spaces. */
const plain = (text: string) => text.replace(/\s/g, " ");
const inLanguage = (language: string, format: () => string) => {
  i18n.language = language;
  return plain(format());
};

describe("figures", () => {
  afterEach(() => {
    i18n.language = "";
  });

  it("writes prices as the reader's language does, so that $9.990 isn't read as nine dollars", () => {
    const price = () => formatPrice(9990);
    expect(plain(price())).toBe("$9.990");
    expect(inLanguage("es-CL", price)).toBe("$9.990");
    expect(inLanguage("es-AR", price)).toBe("$9.990");
    expect(inLanguage("en-US", price)).toBe("CLP 9,990");
    expect(inLanguage("fr-CA", price)).toBe("9 990 $CL");
  });

  it("doesn't write prices in the phone's language where it lacks the country's variant", () => {
    const { NumberFormat } = Intl;
    const spy = jest.spyOn(Intl, "NumberFormat").mockImplementation((locales, options) => {
      const known = [locales].flat().filter((locale) => locale !== "en-CL");
      return new NumberFormat(known[0] ?? "es-CL", options);
    });
    expect(inLanguage("en-US", () => formatPrice(9990))).toBe("CLP 9,990");
    spy.mockRestore();
  });

  it("keeps the short symbol of another currency in its own country", () => {
    expect(inLanguage("en-CA", () => formatPrice(12, "CAD"))).toBe("$12");
  });

  it("writes numbers and measures as the reader's language does", () => {
    expect(inLanguage("es-CL", () => formatNumber(16259.12))).toBe("16.259,1");
    expect(inLanguage("en-US", () => formatNumber(16259.12))).toBe("16,259.1");
    expect(inLanguage("en-US", () => formatNumber(1240))).toBe("1,240");
    expect(inLanguage("es-CL", () => formatMeasure(0.45))).toBe("0,45");
    expect(inLanguage("en-US", () => formatMeasure(0.45))).toBe("0.45");
  });
});
