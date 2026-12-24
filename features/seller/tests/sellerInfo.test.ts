import type { TFunction } from "i18next";
import { memberFor, openingHours } from "../utils/sellerInfo";

const t = ((key: string, { count }: { count: number }) => `${key} ${count}`) as unknown as TFunction;
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

it.each([
  [0, "memberFor.days 1"],
  [29, "memberFor.days 29"],
  [65, "memberFor.months 2"],
  [364, "memberFor.years 1"],
  [800, "memberFor.years 2"],
])("tells how long ago they joined: %i days", (days, text) => expect(memberFor(daysAgo(days), t)).toBe(text));

it("puts the opening hours in order and in the reader's language", () => {
  const hours = {
    sun: { closed: true },
    tuesday: { open: "9:00", close: "18:00" },
    mon: "9-18",
    feriados: "",
  };
  expect(openingHours(hours, "es-CL", "Cerrado")).toEqual([
    { label: "Lunes", value: "9-18" },
    { label: "Martes", value: "9:00 – 18:00" },
    { label: "Domingo", value: "Cerrado" },
    { label: "Feriados", value: "Cerrado" },
  ]);
});

it.each([null, undefined, "9-18", ["9-18"]])("has no opening hours in %j", (hours) =>
  expect(openingHours(hours, "es-CL", "Cerrado")).toEqual([]),
);
