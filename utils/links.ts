const SOCIAL_NETWORKS = [
  { name: "instagram", label: "Instagram", base: "https://instagram.com/" },
  { name: "facebook", label: "Facebook", base: "https://facebook.com/" },
  { name: "tiktok", label: "TikTok", base: "https://tiktok.com/@" },
  { name: "linkedin", label: "LinkedIn", base: "https://linkedin.com/in/" },
] as const;

type SocialNetwork = (typeof SOCIAL_NETWORKS)[number]["name"];
type SocialLinks = Record<string, string>;

const LINKEDIN_COMPANY = "https://linkedin.com/company/";

/** An address as people type it, ready to open: "ekoru.cl" → "https://ekoru.cl". */
export const toWebUrl = (value: string): string =>
  /^https?:\/\//i.test(value.trim()) ? value.trim() : `https://${value.trim()}`;

/** Opens a profile given as an address, without its scheme, or as "@name"; the web keeps the same rules. */
function toSocialUrl(network: (typeof SOCIAL_NETWORKS)[number], value: string, isBusiness: boolean): string {
  const isAddress = /^https?:\/\//i.test(value) || /^[\w-]+(\.[\w-]+)+\//.test(value);
  if (isAddress) return toWebUrl(value);
  const base = network.name === "linkedin" && isBusiness ? LINKEDIN_COMPANY : network.base;
  return `${base}${value.replace(/^@+/, "")}`;
}

/** The social profiles a seller filled in. */
export const getSocialProfiles = (links: SocialLinks | null | undefined, isBusiness: boolean) =>
  SOCIAL_NETWORKS.flatMap((network) => {
    const value = links?.[network.name]?.trim();
    return value ? [{ label: network.label, url: toSocialUrl(network, value, isBusiness) }] : [];
  });

/** The links to save: full addresses, without the emptied ones, and whatever else was already there. */
export function toSocialLinks(
  values: Record<SocialNetwork, string>,
  saved: SocialLinks | null | undefined,
  isBusiness: boolean,
): SocialLinks {
  const links = { ...saved };
  for (const network of SOCIAL_NETWORKS) {
    const value = values[network.name].trim();
    if (value) links[network.name] = toSocialUrl(network, value, isBusiness);
    else delete links[network.name];
  }
  return links;
}
