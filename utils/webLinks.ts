/** What people share of the web, `app.ekoru.cl/es-CL/product/12`: it has the same path in the app. */
const SHARED_PAGE =
  /^https:\/\/(?:staging-)?app\.ekoru\.cl\/[a-z]{2}(?:-[a-z]{2})?(\/(?:product|store-product|service|seller)\/[^/?#]+)/i;

/** The app's path of a link to the web; any other link stays as it came. */
export const toAppPath = (url: string): string => SHARED_PAGE.exec(url)?.[1] ?? url;
