jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("../i18n", () => ({ NAMESPACE: "reviews" }));

const mockMutate = jest.fn();
const mockOptions = jest.fn();
let mockData: unknown;
jest.mock("@apollo/client/react", () => ({
  useMutation: (_document: unknown, options: unknown) => {
    mockOptions(options);
    return [mockMutate, { loading: false }];
  },
  useQuery: () => ({ data: mockData, loading: false }),
}));
jest.mock("@/store/useAuthStore", () => ({ useCurrentSellerId: () => "me" }));
const mockConfirm = jest.fn();
jest.mock("@/hooks/useConfirm", () => ({ __esModule: true, default: () => mockConfirm }));
const mockBack = jest.fn((_fallback: string, onTransition?: () => void) => onTransition?.());
jest.mock("@/hooks/useAppRouter", () => ({ __esModule: true, default: () => ({ back: mockBack }) }));
jest.mock("@/lib/toast", () => ({ showError: jest.fn(), showSuccess: jest.fn() }));

import { InMemoryCache } from "@apollo/client";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { act, renderHook } from "@testing-library/react-native";
import { forgetReviews } from "../config";
import useReviews from "../hooks/useReviews";
import useWriteReview from "../hooks/useWriteReview";

const review = (id: string, authorId: string) => ({ id, authorId, rating: 4, comment: null });

describe("reviews", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMutate.mockResolvedValue({});
    mockData = {
      reviews: { nodes: [review("1", "other"), review("2", "me")], pageInfo: { totalCount: 7 } },
    };
  });

  it("finds the reader's own, and deletes it only once confirmed", async () => {
    const { result } = await renderHook(() => useReviews("SERVICE", "3"));
    expect(result.current.mine?.id).toBe("2");
    expect(result.current.hasMore).toBe(true);

    mockConfirm.mockResolvedValueOnce(false);
    await act(() => result.current.remove("2"));
    expect(mockMutate).not.toHaveBeenCalled();
    mockConfirm.mockResolvedValueOnce(true);
    await act(() => result.current.remove("2"));
    expect(mockMutate).toHaveBeenCalledWith({ variables: { id: "2" } });
  });

  it("needs a rating to publish, and stays there when the API refuses", async () => {
    const { result } = await renderHook(() => useWriteReview("STORE_PRODUCT", "12"));
    expect(result.current.canSend).toBe(false);
    await act(() => {
      result.current.setRating(5);
      result.current.setComment("  Muy bueno ");
    });
    expect(result.current.canSend).toBe(true);

    mockMutate.mockRejectedValueOnce(
      new CombinedGraphQLErrors({ errors: [{ message: "Ya has reseñado este producto" }] }),
    );
    await act(() => result.current.send());
    expect(mockBack).not.toHaveBeenCalled();
    await act(() => result.current.send());
    expect(mockMutate).toHaveBeenCalledWith({ variables: { id: 12, rating: 5, comment: "Muy bueno" } });
    expect(mockBack).toHaveBeenCalled();
  });

  it("forgets the list and the average it moves", () => {
    const cache = new InMemoryCache();
    cache.restore({
      ROOT_QUERY: { __typename: "Query", 'getServiceReviews({"serviceId":"3"})': {}, "getService:3": {} },
      "Service:3": { __typename: "Service", id: "3", name: "Poda", averageRating: 4, reviewCount: 2 },
    });
    forgetReviews(cache, "SERVICE", "3");
    expect(cache.extract()).toEqual({
      ROOT_QUERY: { __typename: "Query", "getService:3": {} },
      "Service:3": { __typename: "Service", id: "3", name: "Poda" },
    });
  });
});
