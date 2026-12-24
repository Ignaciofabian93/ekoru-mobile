// Mock i18next — must come before any imports that use it
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: "3rdParty", init: jest.fn() },
}));

jest.mock("@/i18n", () => ({
  __esModule: true,
  default: {
    use: () => ({ init: jest.fn() }),
  },
  registerTranslations: jest.fn(),
}));

const mockBack = jest.fn();
jest.mock("@/hooks/useAppRouter", () => ({
  __esModule: true,
  default: () => ({ back: mockBack }),
}));

const mockShowError = jest.fn();
jest.mock("@/lib/toast", () => ({ showError: (...args: unknown[]) => mockShowError(...args) }));

// Mock phone-prefix utilities
jest.mock("@/constants/phonePrefixes", () => ({
  getDialCodeByIso: () => "+56",
  splitPhoneNumber: () => ({ prefix: "+56", number: "912345678" }),
}));

// Mock Apollo mutations
const mockUpdateSeller = jest.fn();
const mockUpdatePersonProfile = jest.fn();
const mockUpdateBusinessProfile = jest.fn();

jest.mock("@apollo/client/react", () => ({
  useMutation: (mutation: unknown) => {
    const body: string = (mutation as any)?.loc?.source?.body ?? "";
    if (body.includes("UpdateSeller")) return [mockUpdateSeller, { loading: false }];
    if (body.includes("UpdatePersonProfile")) return [mockUpdatePersonProfile, { loading: false }];
    if (body.includes("UpdateBusinessProfile")) return [mockUpdateBusinessProfile, { loading: false }];
    return [jest.fn(), { loading: false }];
  },
}));

// Shared mock seller
const mockSeller = {
  id: "seller-1",
  email: "test@example.com",
  sellerType: "PERSON",
  profile: {
    __typename: "PersonProfile",
    id: "pp-1",
    sellerId: "seller-1",
    firstName: "Jane",
    lastName: "Doe",
    displayName: "JaneDoe",
    bio: "Hello!",
    birthday: "1993-05-01",
    allowExchanges: true,
  },
  phone: "+56912345678",
  address: "123 Main St",
  country: null,
  region: null,
  city: null,
  county: null,
  website: "https://example.com",
  preferredContactMethod: "EMAIL",
  socialMediaLinks: { instagram: "jane_doe" },
  points: 0,
};

const mockRefreshSeller = jest.fn();

jest.mock("@/store/useAuthStore", () => {
  const mod = {
    __esModule: true,
    default: jest.fn((selector?: (s: unknown) => unknown) => {
      const state = {
        seller: mockSeller,
        refreshSeller: mockRefreshSeller,
      };
      return selector ? selector(state) : state;
    }),
    useSeller: () => mockSeller,
    usePersonProfile: () => mockSeller.profile,
    useBusinessProfile: () => null,
  };
  return mod;
});

jest.mock("expo-localization", () => ({ getLocales: () => [{ regionCode: "CL" }] }));

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { act, renderHook } from "@testing-library/react-native";
import useEditProfile from "../hooks/useEditProfile";

describe("useEditProfile", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdateSeller.mockResolvedValue({
      data: {
        updateSeller: { ...mockSeller, website: "https://updated.com" },
      },
    });
    mockUpdatePersonProfile.mockResolvedValue({
      data: {
        updatePersonProfile: {
          ...mockSeller.profile,
          bio: "Updated bio",
        },
      },
    });
  });

  // ── Initial state ──────────────────────────────────────────────────────────

  it("initialises personValues from the person profile", async () => {
    const { result } = await renderHook(() => useEditProfile());
    expect(result.current.personValues.firstName).toBe("Jane");
    expect(result.current.personValues.lastName).toBe("Doe");
    expect(result.current.personValues.bio).toBe("Hello!");
  });

  it("initialises contactValues with parsed phone number", async () => {
    const { result } = await renderHook(() => useEditProfile());
    expect(result.current.contactValues.phone).toBe("912345678");
    expect(result.current.contactValues.phonePrefix).toBe("+56");
  });

  it("isSaving is false initially", async () => {
    const { result } = await renderHook(() => useEditProfile());
    expect(result.current.isSaving).toBe(false);
  });

  // ── handleLocationChange ───────────────────────────────────────────────────

  it("sets countryId and clears region, city, county", async () => {
    const { result } = await renderHook(() => useEditProfile());
    await act(() => result.current.handleLocationChange("countryId", 42));
    expect(result.current.locationValues.countryId).toBe(42);
    expect(result.current.locationValues.regionId).toBeNull();
    expect(result.current.locationValues.cityId).toBeNull();
    expect(result.current.locationValues.countyId).toBeNull();
  });

  it("sets regionId and clears city, county", async () => {
    const { result } = await renderHook(() => useEditProfile());
    await act(() => {
      result.current.handleLocationChange("countryId", 42);
      result.current.handleLocationChange("regionId", 5);
    });
    expect(result.current.locationValues.regionId).toBe(5);
    expect(result.current.locationValues.cityId).toBeNull();
    expect(result.current.locationValues.countyId).toBeNull();
  });

  it("sets cityId and clears county only", async () => {
    const { result } = await renderHook(() => useEditProfile());
    await act(() => {
      result.current.handleLocationChange("countryId", 42);
      result.current.handleLocationChange("regionId", 5);
      result.current.handleLocationChange("cityId", 10);
    });
    expect(result.current.locationValues.cityId).toBe(10);
    expect(result.current.locationValues.countyId).toBeNull();
  });

  // ── Setters ────────────────────────────────────────────────────────────────

  it("setPersonValues merges new values into state", async () => {
    const { result } = await renderHook(() => useEditProfile());
    await act(() => result.current.setPersonValues((prev) => ({ ...prev, bio: "New bio" })));
    expect(result.current.personValues.bio).toBe("New bio");
  });

  it("setContactValues merges new values into state", async () => {
    const { result } = await renderHook(() => useEditProfile());
    await act(() =>
      result.current.setContactValues((prev) => ({
        ...prev,
        website: "https://new.com",
      })),
    );
    expect(result.current.contactValues.website).toBe("https://new.com");
  });

  // ── handleSave ─────────────────────────────────────────────────────────────

  it("calls UPDATE_SELLER and UPDATE_PERSON_PROFILE on save", async () => {
    const { result } = await renderHook(() => useEditProfile());
    await act(async () => {
      await result.current.handleSave();
    });
    expect(mockUpdateSeller).toHaveBeenCalled();
    expect(mockUpdatePersonProfile).toHaveBeenCalled();
    expect(mockUpdateBusinessProfile).not.toHaveBeenCalled();
  });

  it("keeps the merged seller and goes back after save", async () => {
    const { result } = await renderHook(() => useEditProfile());
    await act(async () => {
      await result.current.handleSave();
    });
    expect(mockRefreshSeller).toHaveBeenCalledWith(
      expect.objectContaining({
        website: "https://updated.com",
        profile: expect.objectContaining({ bio: "Updated bio" }),
      }),
    );
    expect(mockBack).toHaveBeenCalled();
  });

  it("sends no phone when only the prefix is left", async () => {
    const { result } = await renderHook(() => useEditProfile());
    await act(() => result.current.setContactValues((prev) => ({ ...prev, phone: "" })));
    await act(async () => {
      await result.current.handleSave();
    });
    expect(mockUpdateSeller).toHaveBeenCalledWith({
      variables: { input: expect.objectContaining({ phone: "" }) },
    });
  });

  it("says why the profile could not be saved and stays on the screen", async () => {
    mockUpdateSeller.mockRejectedValueOnce(
      new CombinedGraphQLErrors({ errors: [{ message: "El teléfono ya está en uso" }] }),
    );
    const { result } = await renderHook(() => useEditProfile());
    await act(async () => {
      await result.current.handleSave();
    });
    expect(mockShowError).toHaveBeenCalledWith({ title: "saveError", message: "El teléfono ya está en uso" });
    expect(mockRefreshSeller).not.toHaveBeenCalled();
    expect(mockBack).not.toHaveBeenCalled();
  });
});
