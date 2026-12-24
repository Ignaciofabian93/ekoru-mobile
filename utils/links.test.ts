import { getSocialProfiles, toSocialLinks, toWebUrl } from "./links";

it("completes an address typed without its scheme", () => {
  expect(toWebUrl(" ekoru.cl ")).toBe("https://ekoru.cl");
  expect(toWebUrl("http://ekoru.cl")).toBe("http://ekoru.cl");
});

it("opens profiles saved as a name, as an address or without its scheme", () => {
  const links = {
    instagram: "@ana.p",
    tiktok: "ana",
    facebook: "facebook.com/ana",
    linkedin: "https://l.com/a",
  };
  expect(getSocialProfiles(links, false).map(({ url }) => url)).toEqual([
    "https://instagram.com/ana.p",
    "https://facebook.com/ana",
    "https://tiktok.com/@ana",
    "https://l.com/a",
  ]);
  expect(getSocialProfiles({ linkedin: "ekoru", instagram: " " }, true)).toEqual([
    { label: "LinkedIn", url: "https://linkedin.com/company/ekoru" },
  ]);
  expect(getSocialProfiles(null, false)).toEqual([]);
});

it("saves addresses, drops what was emptied and keeps the networks the form doesn't have", () => {
  const values = { instagram: "@ana", facebook: "", tiktok: "", linkedin: "" };
  expect(toSocialLinks(values, { facebook: "https://facebook.com/ana", youtube: "yt" }, false)).toEqual({
    instagram: "https://instagram.com/ana",
    youtube: "yt",
  });
});
