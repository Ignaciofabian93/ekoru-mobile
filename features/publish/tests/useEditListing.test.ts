import { releaseImages, uploadProductImage } from "@/api/images";
import { act, renderHook } from "@testing-library/react-native";
import { LISTING_FORMS } from "../forms";
import useEditListing from "../hooks/useEditListing";

const mockUpdate = jest.fn();
const mockBack = jest.fn((_href: string, done?: () => void) => done?.());
const mockShowError = jest.fn();
jest.mock("@/api/images", () => ({ uploadProductImage: jest.fn(), releaseImages: jest.fn() }));
jest.mock("@/hooks/useAppRouter", () => () => ({ back: mockBack }));
jest.mock("@/lib/toast", () => ({
  showSuccess: jest.fn(),
  showError: (toast: unknown) => mockShowError(toast),
}));
jest.mock("@apollo/client/react", () => ({ useMutation: () => [mockUpdate] }));
jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("../i18n", () => ({ NAMESPACE: "publish" }));

const product = {
  id: 7,
  sellerId: "ana",
  name: "Silla",
  description: "De madera maciza",
  brand: "Ikea",
  color: "Gris",
  price: 15000,
  images: ["product/ana/1.webp", "product/ana/2.webp"],
  condition: "GOOD",
  conditionDescription: null,
  isExchangeable: true,
  badges: ["HANDMADE"],
  interests: ["Libros", "Plantas"],
  productCategoryId: 3,
  productCategory: { departmentCategory: { id: 2, departmentId: 1 } },
};
const input = () => mockUpdate.mock.lastCall?.[0].variables.input;

async function renderEdit() {
  const { result } = await renderHook(() => useEditListing(LISTING_FORMS.PRODUCT, product));
  const set = (field: string, value: unknown) =>
    act(() => (result.current.set as (key: string, value: unknown) => void)(field, value));
  return { result, set, save: () => act(() => result.current.save()) };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockUpdate.mockResolvedValue({});
});

it("uploads only the new photos, keeps the order and lets go of the dropped ones", async () => {
  jest.mocked(uploadProductImage).mockResolvedValueOnce({ key: "product/ana/3.webp", imageUrl: "" });
  const { set, save } = await renderEdit();
  await set("images", ["product/ana/2.webp", "file:///new.jpg"]);
  await save();

  expect(uploadProductImage).toHaveBeenCalledTimes(1);
  expect(input()).toMatchObject({
    id: 7,
    price: 15000,
    interests: ["Libros", "Plantas"],
    images: ["product/ana/2.webp", "product/ana/3.webp"],
  });
  expect(releaseImages).toHaveBeenCalledWith(["product/ana/1.webp"]);
  expect(mockBack).toHaveBeenCalled();
});

it("clears what was emptied", async () => {
  const { set, save } = await renderEdit();
  await set("color", "");
  await set("isExchangeable", false);
  await save();
  expect(input()).toMatchObject({ color: null, isExchangeable: false, interests: [] });
});

it("doesn't save with something missing", async () => {
  const { result, set, save } = await renderEdit();
  await set("name", " ");
  await save();
  expect(result.current.errors.name).toBe("feedback.name");
  expect(mockShowError).toHaveBeenCalledWith({ title: "feedback.missing" });
  expect(mockUpdate).not.toHaveBeenCalled();
});

it("stays, and keeps the photos, when saving fails", async () => {
  mockUpdate.mockRejectedValueOnce(new Error("offline"));
  const { result, save } = await renderEdit();
  await save();
  expect(mockShowError).toHaveBeenCalled();
  expect(releaseImages).not.toHaveBeenCalled();
  expect(mockBack).not.toHaveBeenCalled();
  expect(result.current.isSaving).toBe(false);
});
