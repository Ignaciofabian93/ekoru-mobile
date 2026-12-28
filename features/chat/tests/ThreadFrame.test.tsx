import { MainLayout } from "@/components/Layout";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { DeviceEventEmitter, Platform, StyleSheet, Text, TextInput } from "react-native";
import ThreadFrame from "../ui/ThreadFrame";

const mockHeaderShown = jest.fn();

jest.mock("expo-router", () => ({
  Stack: {
    Screen: ({ options }: { options: { headerShown: boolean } }) => {
      mockHeaderShown(options.headerShown);
      return null;
    },
  },
}));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, right: 0, bottom: 0, left: 0 }),
}));

const send = (name: string, height: number) =>
  act(() => DeviceEventEmitter.emit(name, { endCoordinates: { height } }));

const roomAbove = () => StyleSheet.flatten(screen.getByText("Javiera").parent?.props.style).paddingTop;

describe("ThreadFrame on Android", () => {
  beforeEach(() => jest.replaceProperty(Platform, "OS", "android"));
  afterEach(() => jest.restoreAllMocks());

  it("takes the room of the app's header while writing, and only then", async () => {
    await render(
      <MainLayout scroll={false} footer={<TextInput accessibilityLabel="Mensaje" />}>
        <ThreadFrame>
          <Text>Javiera</Text>
        </ThreadFrame>
      </MainLayout>,
    );

    // The search of the header opens it too, and has to stay.
    await send("keyboardDidShow", 276);
    expect(mockHeaderShown).toHaveBeenLastCalledWith(true);
    expect(roomAbove()).toBe(0);

    await fireEvent(screen.getByLabelText("Mensaje"), "focus", { target: { isConnected: true } });
    expect(mockHeaderShown).toHaveBeenLastCalledWith(false);
    expect(roomAbove()).toBe(40);

    await send("keyboardDidHide", 0);
    expect(mockHeaderShown).toHaveBeenLastCalledWith(true);
    expect(roomAbove()).toBe(0);
  });
});
