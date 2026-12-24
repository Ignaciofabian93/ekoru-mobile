import { toDecimal, toList, toNumber, toPercentage, toPositive } from "../utils/fields";

it("takes decimals with a point or a comma, and only one", () => {
  expect(toDecimal("1,5 kg")).toBe("1.5");
  expect(toDecimal("1.2.3")).toBe("1.23");
  expect(toDecimal("12.")).toBe("12.");
});

it("keeps a share within the whole", () => {
  expect(toPercentage("33,3")).toBe("33.3");
  expect(toPercentage("250")).toBe("100");
});

it("tells an empty field from a zero", () => {
  expect(toNumber("")).toBeNull();
  expect(toNumber("0")).toBe(0);
  expect(toPositive("0")).toBeNull();
});

it("splits a list without blanks or repeats", () => {
  expect(toList("Vegano, , algodón,vegano ")).toEqual(["Vegano", "algodón"]);
  expect(toList("Sin BPA, libre de tóxicos\nLiviana", "\n")).toEqual([
    "Sin BPA, libre de tóxicos",
    "Liviana",
  ]);
});
