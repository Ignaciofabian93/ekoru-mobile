import { fireEvent, render, screen } from "@testing-library/react-native";
import type { CommunityEvent } from "../types";
import EventCard from "../ui/EventCard";

let mockIsOrganizer = false;
jest.mock("@/hooks/useIsOwner", () => ({ __esModule: true, default: () => mockIsOrganizer }));
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "es-CL" } }),
}));
jest.mock("../i18n", () => ({}));

const EVENT: CommunityEvent = {
  id: 1,
  title: "Taller de compostaje",
  content: "Aprende a compostar en casa.",
  capacity: 10,
  remainingCapacity: 4,
  registrationCount: 6,
  locationType: "HYBRID",
  address: "Av. Italia 1234",
  countyName: "Providencia",
  onlineUrl: "https://example.com/taller",
};

const onReserve = jest.fn();
const onRelease = jest.fn();
const show = (event: Partial<CommunityEvent> = {}, isReserved = false) =>
  render(
    <EventCard
      event={{ ...EVENT, ...event }}
      isReserved={isReserved}
      busy={false}
      onReserve={onReserve}
      onRelease={onRelease}
    />,
  );

beforeEach(() => {
  mockIsOrganizer = false;
  jest.clearAllMocks();
});

it("takes a place, and keeps the link for those who have one", async () => {
  await show();
  expect(screen.getByText("Av. Italia 1234, Providencia")).toBeTruthy();
  expect(screen.queryByText("events.join")).toBeNull();
  await fireEvent.press(screen.getByText("events.reserve"));
  expect(onReserve).toHaveBeenCalledTimes(1);
});

it("lets go of the place and shows the link once reserved", async () => {
  await show({}, true);
  expect(screen.getByText("events.join")).toBeTruthy();
  expect(screen.queryByText("events.reserve")).toBeNull();
  await fireEvent.press(screen.getByText("events.cancel"));
  expect(onRelease).toHaveBeenCalledTimes(1);
});

it("takes nobody else when it is full", async () => {
  await show({ remainingCapacity: 0 });
  await fireEvent.press(screen.getByText("events.full"));
  expect(onReserve).not.toHaveBeenCalled();
});

it("offers the organizer no place in their own event", async () => {
  mockIsOrganizer = true;
  await show();
  expect(screen.getByText("events.join")).toBeTruthy();
  expect(screen.queryByText("events.reserve")).toBeNull();
});
