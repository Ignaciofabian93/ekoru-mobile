export interface Country {
  id: number;
  country: string;
  /** ISO 3166-1 alpha-2, e.g. "CL". */
  code?: string | null;
}

export interface Region {
  id: number;
  region: string;
}

export interface City {
  id: number;
  city: string;
}

export interface County {
  id: number;
  county: string;
}
