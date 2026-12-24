import type { MaterialRow } from "../types";
import { toNumber } from "./fields";

/** Most products are made of one material. */
export const NEW_MATERIAL: MaterialRow = { materialTypeId: null, percentage: "100" };

/** Rounded, since decimals such as 33.3 never add up exactly. */
export const totalPercentage = (rows: MaterialRow[]) =>
  Math.round(rows.reduce((sum, { percentage }) => sum + (toNumber(percentage) ?? 0), 0) * 100) / 100;

/** The API takes a composition only when it describes the whole product. */
export const isFullComposition = (rows: MaterialRow[]) =>
  rows.every(({ materialTypeId, percentage }) => materialTypeId !== null && Number(percentage) > 0) &&
  totalPercentage(rows) === 100;
