import { includesText } from "./includesText";

describe("includesText", () => {
  it.each([
    ["Concepción", "concepcion"],
    ["Ñuñoa", "nunoa"],
    ["Viña del Mar", "VIÑA "],
    ["São Paulo", "sao p"],
    ["Québec", ""],
  ])("finds %s by typing “%s”", (text, typed) => {
    expect(includesText(text, typed)).toBe(true);
  });

  it("leaves out the rest", () => {
    expect(includesText("Maipú", "maule")).toBe(false);
  });
});
