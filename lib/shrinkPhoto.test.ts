import shrinkPhoto from "./shrinkPhoto";

const mockResize = jest.fn();
const mockSave = jest.fn();
const mockRelease = jest.fn();
jest.mock("./logger", () => ({ logger: { warn: jest.fn() } }));
jest.mock("expo-image-manipulator", () => ({
  SaveFormat: { JPEG: "jpeg", PNG: "png" },
  ImageManipulator: {
    manipulate: () => ({
      resize: (size: object) => {
        mockResize(size);
        return { renderAsync: () => Promise.resolve({ saveAsync: mockSave, release: mockRelease }) };
      },
      release: mockRelease,
    }),
  },
}));

const camera = { uri: "file:///camera.jpg", width: 4000, height: 3000, mimeType: "image/jpeg" };

beforeEach(() => {
  jest.clearAllMocks();
  mockSave.mockResolvedValue({ uri: "file:///small.jpg" });
});

it("shrinks a camera photo by its longest side and frees the memory", async () => {
  await expect(shrinkPhoto(camera)).resolves.toBe("file:///small.jpg");
  expect(mockResize).toHaveBeenLastCalledWith({ width: 1600 });
  expect(mockSave).toHaveBeenLastCalledWith({ compress: 0.8, format: "jpeg" });
  expect(mockRelease).toHaveBeenCalledTimes(2);

  await shrinkPhoto({ ...camera, width: 3000, height: 4000 });
  expect(mockResize).toHaveBeenLastCalledWith({ height: 1600 });
});

it("keeps a PNG as PNG, for logos without a background", async () => {
  await shrinkPhoto({ ...camera, mimeType: "image/png" });
  expect(mockSave).toHaveBeenLastCalledWith({ compress: 0.8, format: "png" });
});

it("leaves small photos alone, and sends the original when it can't be shrunk", async () => {
  await expect(shrinkPhoto({ ...camera, width: 1600, height: 1200 })).resolves.toBe(camera.uri);
  expect(mockResize).not.toHaveBeenCalled();

  mockSave.mockRejectedValueOnce(new Error("no space left"));
  await expect(shrinkPhoto(camera)).resolves.toBe(camera.uri);
});
