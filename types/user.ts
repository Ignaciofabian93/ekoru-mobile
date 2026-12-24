/* eslint-disable @typescript-eslint/naming-convention */
import type { BusinessType, ContactMethod, SellerType } from "./enums";
import type { City, Country, County, Region } from "./location";

/** The account of the signed-in seller. */
export type Seller = {
  id: string;
  email: string;
  sellerType: SellerType;
  /** False while they keep their account paused: nobody sees them or what they published. */
  isActive?: boolean;
  isVerified: boolean;
  /** One or the other, by `sellerType`. */
  profile: PersonProfile | BusinessProfile;

  address?: string;
  county?: County;
  city?: City;
  region?: Region;
  country?: Country;

  phone?: string;
  website?: string;
  preferredContactMethod?: ContactMethod;
  socialMediaLinks?: Record<string, string>;

  points: number;
  sellerLevel?: { levelName: string };
  /** Absent until the seller saves once. */
  preferences?: SellerPreferences;
};

type Nullable<T> = { [K in keyof T]?: T[K] | null };

/** Any seller, with whatever of them a query asked for. */
export type PublicSeller = {
  id: string;
  sellerType?: SellerType | null;
  isVerified?: boolean | null;
  profile?: Nullable<PersonProfile> | Nullable<BusinessProfile> | null;
  address?: string | null;
  county?: { county: string } | null;
  region?: { region: string } | null;
  country?: { country: string } | null;
  createdAt?: string | null;
  website?: string | null;
  /** Only when they chose to show them. */
  socialMediaLinks?: Record<string, string> | null;
  /** Only the seller gets their own. */
  preferences?: Partial<SellerPreferences> | null;
  phone?: string | null;
  /** Only whoever sold them something gets it. */
  email?: string | null;
  /** Whether they connected Cobros, so EKORU can pay them. */
  canReceivePayments?: boolean | null;
};

export type SellerLike = PublicSeller | null | undefined;

export type PersonProfile = {
  __typename: "PersonProfile";
  firstName: string;
  lastName?: string;
  displayName?: string;
  bio?: string;
  birthday?: string;
  profileImage?: string;
  coverImage?: string;
  allowExchanges: boolean;
};

export type BusinessProfile = {
  __typename: "BusinessProfile";
  businessName: string;
  description?: string;
  logo?: string;
  coverImage?: string;
  businessType: BusinessType;
  /** Tag ids, e.g. "zeroWaste". */
  tags?: string[];

  legalBusinessName?: string;
  taxId?: string;
  businessStartDate?: string;
  legalRepresentative?: string;
  legalRepresentativeTaxId?: string;

  // For RETAIL and MIXED
  shippingPolicy?: string;
  returnPolicy?: string;

  // For SERVICES and MIXED
  serviceArea?: string;
  yearsOfExperience?: number;
  travelRadius?: number;
  certifications?: string[];

  /** By day; the API doesn't fix its shape. */
  businessHours?: unknown;
};

export type SellerPreferences = {
  enableEmailNotifications: boolean;
  enableTwoFactorAuth: boolean;
  showMySocials: boolean;
  /** Only matters for a person: a business's address is always public. */
  showMyAddress: boolean;
};
