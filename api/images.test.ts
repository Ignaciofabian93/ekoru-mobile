import api from "@/api/client";
import { AxiosError } from "axios";
import { releaseImages, uploadProductImage } from "./images";

jest.mock("@/api/client", () => ({ __esModule: true, default: { post: jest.fn() } }));
const post = jest.mocked(api.post);

beforeEach(() => post.mockReset());

it("gives the key the gateway stored the photo with", async () => {
  const answer = {
    success: true,
    key: "product/ana/1.webp",
    imageUrl: "https://cdn.test/product/ana/1.webp",
  };
  post.mockResolvedValueOnce({ data: answer });
  await expect(uploadProductImage("file:///a.jpg")).resolves.toMatchObject({ key: "product/ana/1.webp" });
});

it("sends the photo once more when nothing answered, but not when the gateway refused it", async () => {
  const unanswered = new AxiosError("Network Error", AxiosError.ERR_NETWORK);
  post.mockRejectedValueOnce(unanswered).mockResolvedValueOnce({ data: { key: "product/ana/1.webp" } });
  await expect(uploadProductImage("file:///a.jpg")).resolves.toMatchObject({ key: "product/ana/1.webp" });

  post.mockReset().mockRejectedValue(unanswered);
  await expect(uploadProductImage("file:///a.jpg")).rejects.toBe(unanswered);
  expect(post).toHaveBeenCalledTimes(2);

  post.mockReset().mockRejectedValue(new AxiosError("Too large", AxiosError.ERR_BAD_REQUEST));
  await expect(uploadProductImage("file:///a.jpg")).rejects.toThrow("Too large");
  expect(post).toHaveBeenCalledTimes(1);
});

it("fails, instead of saving a broken address, when there is no key", async () => {
  post.mockResolvedValueOnce({ data: { success: true } });
  await expect(uploadProductImage("file:///a.jpg")).rejects.toThrow();
});

it("lets go of dropped photos, and doesn't mind if that fails", async () => {
  await releaseImages([]);
  expect(post).not.toHaveBeenCalled();
  post.mockRejectedValueOnce(new Error("offline"));
  await expect(releaseImages(["product/ana/1.webp"])).resolves.toBeUndefined();
});
