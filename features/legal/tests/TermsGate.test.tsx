import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";

import TermsGate from "../ui/TermsGate";

type Status = {
  currentVersion: number | null;
  acceptedVersion: number | null;
  mustAccept: boolean;
  summary: string | null;
};

const mockState: {
  seller: { id: string } | null;
  pathname: string;
  status: Status | null;
} = { seller: { id: "s1" }, pathname: "/(tabs)", status: null };
const mockAccept = jest.fn();
const mockRefetch = jest.fn();
const mockLogout = jest.fn();
const mockPush = jest.fn();

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, vars?: Record<string, unknown>) =>
      vars ? `${key} ${JSON.stringify(vars)}` : key,
    i18n: { language: "es" },
  }),
}));
jest.mock("../i18n", () => ({}));
jest.mock("expo-router", () => ({
  usePathname: () => mockState.pathname,
  useRouter: () => ({ push: mockPush }),
}));
jest.mock("@/store/useAuthStore", () => ({
  __esModule: true,
  default: (pick: (s: { seller: unknown; logout: () => void }) => unknown) =>
    pick({ seller: mockState.seller, logout: mockLogout }),
}));
jest.mock("@/lib/toast", () => ({ showError: jest.fn() }));
jest.mock("@/components/Primitives/Button/MainButton", () => {
  const { Pressable, Text } = jest.requireActual("react-native");
  return {
    __esModule: true,
    default: ({ text, onPress }: { text: string; onPress: () => void }) => (
      <Pressable accessibilityRole="button" onPress={onPress}>
        <Text>{text}</Text>
      </Pressable>
    ),
  };
});
jest.mock("@apollo/client/react", () => ({
  useQuery: (_doc: unknown, opts: { skip?: boolean }) => ({
    data: opts.skip || !mockState.status ? undefined : { myTermsStatus: mockState.status },
    refetch: mockRefetch,
  }),
  useMutation: () => [mockAccept, { loading: false }],
}));

describe("TermsGate (LEG-1)", () => {
  beforeEach(() => {
    mockState.seller = { id: "s1" };
    mockState.pathname = "/(tabs)";
    mockState.status = {
      currentVersion: 2,
      acceptedVersion: 1,
      mustAccept: true,
      summary: "Nueva cláusula 14",
    };
    mockAccept.mockReset().mockResolvedValue({});
    mockRefetch.mockReset();
    mockLogout.mockReset();
    mockPush.mockReset();
  });

  it("asks for the new version, with what changed, and records the acceptance", async () => {
    render(<TermsGate />);
    expect(screen.getByText("gate.title")).toBeTruthy();
    expect(screen.getByText('gate.body {"version":2}')).toBeTruthy();
    expect(screen.getByText("Nueva cláusula 14")).toBeTruthy();

    fireEvent.press(screen.getByText("gate.accept"));
    // A cold first run can take over a second to settle.
    await waitFor(() => expect(mockRefetch).toHaveBeenCalled(), { timeout: 5000 });
    expect(mockAccept).toHaveBeenCalledWith({ variables: { version: 2, language: "ES" } });
  });

  it("opens the terms screen and lets the person sign out", () => {
    render(<TermsGate />);
    fireEvent.press(screen.getByText("gate.read"));
    expect(mockPush).toHaveBeenCalledWith("/(legal)/terms-and-policies");
    fireEvent.press(screen.getByText("gate.signOut"));
    expect(mockLogout).toHaveBeenCalled();
  });

  it("stays away from visitors, accounts up to date and the terms screen", () => {
    mockState.seller = null;
    const first = render(<TermsGate />);
    expect(screen.queryByText("gate.accept")).toBeNull();
    first.unmount();

    mockState.seller = { id: "s1" };
    mockState.status = { currentVersion: 2, acceptedVersion: 2, mustAccept: false, summary: null };
    const second = render(<TermsGate />);
    expect(screen.queryByText("gate.accept")).toBeNull();
    second.unmount();

    mockState.status = { currentVersion: 2, acceptedVersion: null, mustAccept: true, summary: null };
    mockState.pathname = "/terms-and-policies";
    render(<TermsGate />);
    expect(screen.queryByText("gate.accept")).toBeNull();
  });
});
