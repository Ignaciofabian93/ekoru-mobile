import { redirectSystemPath } from "@/app/+native-intent";
import { Linking, Platform } from "react-native";
import { toAppPath } from "./webLinks";

it("opens what people share of the web in the app", () => {
  expect(toAppPath("https://app.ekoru.cl/es-CL/product/12?utm_source=x")).toBe("/product/12");
  expect(toAppPath("https://app.ekoru.cl/fr/store-product/7/")).toBe("/store-product/7");
  expect(toAppPath("https://staging-app.ekoru.cl/en-US/seller/ab-1#reviews")).toBe("/seller/ab-1");
});

it("leaves every other link as it came", () => {
  for (const url of [
    "ekoru://product/12",
    "https://app.ekoru.cl/es-CL/reset-password?token=t",
    "https://app.ekoru.cl/es-CL/product",
    "https://app.ekoru.cl.example.com/es-CL/product/12",
  ]) {
    expect(toAppPath(url)).toBe(url);
  }
});

it("keeps the link that opens the app when the phone is slow to give it", async () => {
  Platform.OS = "android";
  const given = jest.spyOn(Linking, "getInitialURL");
  const open = () => redirectSystemPath({ path: "ekoru:///", initial: true });

  given.mockResolvedValueOnce("https://app.ekoru.cl/es-CL/product/12");
  expect(await open()).toBe("/product/12");
  given.mockResolvedValueOnce(null);
  expect(await open()).toBe("ekoru:///");
  given.mockRejectedValueOnce(new Error("no activity"));
  expect(await open()).toBe("ekoru:///");
});
