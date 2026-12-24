import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { act, renderHook } from "@testing-library/react-native";
import useCheckout from "../hooks/useCheckout";

jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("../i18n", () => ({ NAMESPACE: "cart" }));
jest.mock("expo-router", () => ({ useLocalSearchParams: () => ({ g: "s1" }) }));
jest.mock("@/lib/logger", () => ({ logger: { error: jest.fn() } }));

const mockReplace = jest.fn();
jest.mock("@/hooks/useAppRouter", () => ({ __esModule: true, default: () => ({ replace: mockReplace }) }));

const mockStepBack = jest.fn();
jest.mock("@/hooks/useStepBack", () => ({
  __esModule: true,
  default: (...args: unknown[]) => mockStepBack(...args),
}));

const mockShowError = jest.fn();
jest.mock("@/lib/toast", () => ({ showError: (...args: unknown[]) => mockShowError(...args) }));

const mockOpen = jest.fn();
jest.mock("../utils/paymentHandoff", () => ({
  openPaymentHandoff: (redirect: unknown) => mockOpen(redirect),
  paymentReturnUrl: () => "https://api.test/return",
}));

jest.mock("@/store/useCartStore", () => ({
  useCartGroups: () => [
    {
      id: "s1",
      subtotal: 9000,
      items: [{ productId: 7, quantity: 2 }],
    },
  ],
}));

const mockCreateOrder = jest.fn();
const mockCreatePayment = jest.fn();
jest.mock("@apollo/client/react", () => ({
  useMutation: (document: { definitions: { name: { value: string } }[] }) => [
    document.definitions[0].name.value === "CreateOrder" ? mockCreateOrder : mockCreatePayment,
  ],
}));

const redirect = { kind: "URL", url: "https://pay.test" };

beforeEach(() => {
  jest.clearAllMocks();
  mockCreateOrder.mockResolvedValue({ data: { createOrder: { id: 31 } } });
  mockCreatePayment.mockResolvedValue({ data: { createPayment: { paymentId: "p1", redirect } } });
});

it("orders the seller's items for pickup and opens the payment", async () => {
  const { result } = await renderHook(() => useCheckout());
  await act(() => result.current.pay());

  expect(mockCreateOrder.mock.calls[0][0].variables.input).toEqual({
    items: [{ storeProductId: 7, quantity: 2 }],
    shippingMethod: "IN_HOUSE_PICKUP",
    shippingAddress: undefined,
    currency: "CLP",
  });
  expect(mockCreatePayment.mock.calls[0][0].variables.input).toMatchObject({ orderId: 31 });
  expect(mockOpen).toHaveBeenCalledWith(redirect);
});

it("stops the spinner together with the change of screen, never after it", async () => {
  const { result } = await renderHook(() => useCheckout());
  await act(() => result.current.pay());

  const [href, onTransition] = mockReplace.mock.calls[0];
  expect(href).toMatchObject({
    pathname: "/(cart)/confirmation",
    params: { paymentId: "p1", orderId: "31", group: "s1" },
  });
  expect(result.current.isPaying).toBe(true);
  await act(() => onTransition());
  expect(result.current.isPaying).toBe(false);
});

it("stays on checkout, ready to try again, when the order fails", async () => {
  mockCreateOrder.mockRejectedValue(new CombinedGraphQLErrors({ errors: [{ message: "Sin stock" }] }));
  const { result } = await renderHook(() => useCheckout());
  await act(() => result.current.pay());

  expect(mockShowError).toHaveBeenCalledWith(expect.objectContaining({ message: "Sin stock" }));
  expect(mockReplace).not.toHaveBeenCalled();
  expect(result.current.isPaying).toBe(false);
});

it("pays the order already made when trying again, until the API refuses it", async () => {
  const { result } = await renderHook(() => useCheckout());
  mockCreatePayment.mockRejectedValueOnce(new Error("fetch failed: no connection"));
  await act(() => result.current.pay());
  await act(() => result.current.pay());
  expect(mockCreatePayment).toHaveBeenCalledTimes(2);
  expect(mockCreateOrder).toHaveBeenCalledTimes(1);

  mockCreatePayment.mockRejectedValueOnce(
    new CombinedGraphQLErrors({ errors: [{ message: "La orden expiró" }] }),
  );
  await act(() => result.current.pay());
  await act(() => result.current.pay());
  expect(mockCreateOrder).toHaveBeenCalledTimes(2);
});

it("goes back one step at a time, and stays put while paying", async () => {
  const { result } = await renderHook(() => useCheckout());
  const goBack = () => act(() => mockStepBack.mock.lastCall?.[1]());
  // On the first step, going back leaves
  expect(mockStepBack.mock.lastCall?.[0]).toBe(false);

  await act(() => result.current.next());
  await act(() => result.current.next());
  expect(mockStepBack.mock.lastCall?.[0]).toBe(true);
  await goBack();
  expect(result.current.step).toBe("payment");

  await act(() => result.current.pay());
  await goBack();
  expect(result.current.step).toBe("payment");
});
