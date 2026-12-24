export interface CommunityCategory {
  id: number;
  category: string;
  slug: string;
  description: string | null;
  subcategories: { id: number; subcategory: string; slug: string; description: string | null }[];
}

export interface CommunityCategoryDetail {
  id: number;
  translation: { id: number; category: string; slug: string; description: string | null } | null;
  subcategories: CommunitySubcategoryDetail[];
}

export interface CommunitySubcategoryDetail {
  id: number;
  translation: { id: number; subCategory: string; slug: string; description: string | null } | null;
}

/** A workshop or a meeting run by a business. */
export interface CommunityEvent {
  id: number;
  title: string;
  content: string;
  coverImage?: string | null;
  startDate?: string | null;
  /** Null when there is no limit. */
  capacity?: number | null;
  registrationCount: number;
  remainingCapacity?: number | null;
  /** Null for the ones EKORU runs. */
  organizerId?: string | null;
  locationType: "IN_PERSON" | "ONLINE" | "HYBRID";
  address?: string | null;
  countyName?: string | null;
  cityName?: string | null;
  onlineUrl?: string | null;
}

/** A place the signed-in person holds. */
export interface EventRegistration {
  id: number;
  communityPostId: number;
}
