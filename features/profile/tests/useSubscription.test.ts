import { MY_SUBSCRIPTION, PERSON_MEMBERSHIPS } from "@/graphql/subscription/queries";
import { act, renderHook } from "@testing-library/react-native";
import useMyPlan from "../hooks/useMyPlan";
import useSubscription from "../hooks/useSubscription";

const mockAnswers = new Map<unknown, unknown>();
const mockAsked = new Map<unknown, unknown>();
const mockRefetch = jest.fn();
const mockCreatePayment = jest.fn();
jest.mock("@apollo/client/react", () => ({
  useQuery: (query: unknown, options?: { skip?: boolean; variables?: unknown }) => {
    mockAsked.set(query, options?.variables);
    return {
      data: options?.skip ? undefined : mockAnswers.get(query),
      loading: !options?.skip && !mockAnswers.has(query),
      refetch: mockRefetch,
    };
  },
  useMutation: () => [mockCreatePayment],
}));
jest.mock("@/store/useAuthStore", () => ({
  useIsAuthenticated: () => true,
  useSeller: () => ({ country: { id: 1 } }),
  usePersonProfile: () => ({ firstName: "Camila" }),
}));
jest.mock("@/hooks/useApiLanguage", () => ({ __esModule: true, default: () => "ES" }));

const mockOpen = jest.fn();
jest.mock("@/features/cart/utils/paymentHandoff", () => ({
  openPaymentHandoff: (redirect: unknown) => mockOpen(redirect),
  paymentReturnUrl: () => "https://api.test/return",
}));

const mockShowSuccess = jest.fn();
const mockShowError = jest.fn();
jest.mock("@/lib/toast", () => ({
  showSuccess: (...args: unknown[]) => mockShowSuccess(...args),
  showError: (...args: unknown[]) => mockShowError(...args),
}));

const membership = (id: number, membershipType: string, durationMonths: number, price: number) => ({
  id,
  membershipType,
  durationMonths,
  pricing: { price, currency: "CLP" },
  translation: { name: membershipType, description: [] },
});

const basic = (endDate: string | null) => ({ plan: "BASIC", membershipId: "2", endDate });

beforeEach(() => {
  jest.clearAllMocks();
  mockAnswers.clear();
  mockAnswers.set(PERSON_MEMBERSHIPS, {
    personMemberships: [
      membership(1, "FREEMIUM", 12, 0),
      membership(2, "BASIC", 1, 3000),
      membership(3, "BASIC", 12, 30000),
      membership(4, "ADVANCED", 1, 8000),
    ],
  });
  mockCreatePayment.mockResolvedValue({ data: { createMembershipPayment: { redirect: { kind: "URL" } } } });
});

it("reads the plan from the active subscription, or takes the free one without any", async () => {
  mockAnswers.set(MY_SUBSCRIPTION, { mySubscription: basic("2027-01-31") });
  expect((await renderHook(() => useMyPlan())).result.current.myPlan).toEqual(basic("2027-01-31"));

  mockAnswers.set(MY_SUBSCRIPTION, { mySubscription: null });
  expect((await renderHook(() => useMyPlan())).result.current.myPlan).toMatchObject({
    plan: "FREEMIUM",
    endDate: null,
  });
});

it("asks for the prices of the seller's own country", async () => {
  await renderHook(() => useSubscription());
  expect(mockAsked.get(PERSON_MEMBERSHIPS)).toEqual({ language: "ES", countryId: 1 });
});

it("sells nothing until it knows the plan the seller already has", async () => {
  const { result, rerender } = await renderHook(() => useSubscription());
  expect(result.current).toMatchObject({ offers: [], loading: true });

  mockAnswers.set(MY_SUBSCRIPTION, { mySubscription: basic("2027-01-31") });
  await rerender({});
  expect(result.current).toMatchObject({
    currentPlan: { key: "BASIC" },
    currentTerm: { months: 1, price: 3000 },
    loading: false,
  });
  expect(result.current.offers.map(({ change }) => change)).toEqual(["wait", "extend", "upgrade"]);
});

it("offers each plan for the chosen months, or for the ones it is sold for", async () => {
  mockAnswers.set(MY_SUBSCRIPTION, { mySubscription: null });
  const { result } = await renderHook(() => useSubscription());
  expect(result.current).toMatchObject({ lengths: [1, 12], months: 1 });

  await act(() => result.current.setMonths(12));
  expect(result.current.offers.map(({ term }) => term?.id)).toEqual([1, 3, 4]);
});

describe("paying for more months of the same plan", () => {
  const extend = async (endDateAfter: string) => {
    mockAnswers.set(MY_SUBSCRIPTION, { mySubscription: basic("2027-01-31") });
    mockRefetch.mockResolvedValue({ data: { mySubscription: basic(endDateAfter) } });
    const { result } = await renderHook(() => useSubscription());
    await act(() => result.current.pay(result.current.offers[1]));
    expect(result.current.isPaying).toBe(false);
  };

  it("is done once the end date moves", async () => {
    await extend("2027-02-28");
    expect(mockCreatePayment.mock.calls[0][0].variables.membershipId).toBe(2);
    expect(mockOpen).toHaveBeenCalledTimes(1);
    expect(mockShowSuccess).toHaveBeenCalledTimes(1);
  });

  it("isn't when the buyer comes back without paying", async () => {
    await extend("2027-01-31");
    expect(mockShowSuccess).not.toHaveBeenCalled();
    expect(mockShowError).toHaveBeenCalledTimes(1);
  });
});
