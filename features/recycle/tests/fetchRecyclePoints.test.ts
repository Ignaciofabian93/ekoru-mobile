import { fetchRecyclePoints } from "../api/fetchRecyclePoints";

const SANTIAGO = { latitude: -33.4489, longitude: -70.6693 };

const answer = (status: number, body: unknown = {}) => ({
  status,
  ok: status >= 200 && status < 300,
  json: async () => body,
});

describe("fetchRecyclePoints", () => {
  const mockFetch = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    mockFetch.mockReset();
    global.fetch = mockFetch;
  });

  afterEach(() => jest.useRealTimers());

  it("asks the web for the points around, and keeps the materials it knows", async () => {
    mockFetch.mockResolvedValue(
      answer(200, {
        points: [{ id: 7, lat: -33.45, lon: -70.66, name: "Punto", materials: ["glass", "lava"] }],
      }),
    );

    await expect(fetchRecyclePoints(SANTIAGO)).resolves.toEqual([
      { id: 7, name: "Punto", coordinate: { latitude: -33.45, longitude: -70.66 }, materials: ["glass"] },
    ]);
    expect(mockFetch.mock.calls[0][0]).toContain("/api/recycle-points?lat=-33.44890&lng=-70.66930");
  });

  it("asks again while the area is loading", async () => {
    mockFetch.mockResolvedValueOnce(answer(202)).mockResolvedValueOnce(answer(200, { points: [] }));

    const points = fetchRecyclePoints(SANTIAGO);
    await jest.advanceTimersByTimeAsync(1_000);

    await expect(points).resolves.toEqual([]);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("fails when the points can't be reached", async () => {
    mockFetch.mockResolvedValue(answer(503));

    await expect(fetchRecyclePoints(SANTIAGO)).rejects.toThrow("HTTP 503");
  });
});
