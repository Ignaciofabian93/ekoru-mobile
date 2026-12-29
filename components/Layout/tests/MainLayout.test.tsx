import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { BottomTabBarHeightContext } from "expo-router/js-tabs";
import { DeviceEventEmitter, Platform, StyleSheet, Text, TextInput } from "react-native";
import { MainLayout, useIsWriting } from "../Layouts";
import { TAB_BAR_GAP, TAB_BAR_HEIGHT } from "../settings";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 24, left: 0 }),
}));

const send = (name: string, height: number) =>
  act(() => DeviceEventEmitter.emit(name, { endCoordinates: { height } }));
const openKeyboard = () => send("keyboardDidShow", 276);
const closeKeyboard = () => send("keyboardDidHide", 0);

const focus = (field = { isConnected: true }) =>
  fireEvent(screen.getByLabelText("Nombre"), "focus", { target: field });

const roomBelow = () => StyleSheet.flatten(screen.root?.props.style).paddingBottom;

const Field = () => <TextInput accessibilityLabel="Nombre" />;
const State = () => <Text>{useIsWriting() ? "writing" : "reading"}</Text>;

describe("MainLayout with the keyboard", () => {
  beforeEach(() => jest.replaceProperty(Platform, "OS", "android"));
  afterEach(() => jest.restoreAllMocks());

  it("shrinks to stay above it, and takes the room back", async () => {
    await render(
      <MainLayout>
        <Field />
      </MainLayout>,
    );
    await focus();
    expect(roomBelow()).toBe(24);

    await openKeyboard();
    expect(roomBelow()).toBe(300);

    await closeKeyboard();
    expect(roomBelow()).toBe(24);
  });

  it("leaves the space of the bar to the footer", async () => {
    await render(<MainLayout footer={<Field />}>{null}</MainLayout>);
    await focus();
    await openKeyboard();
    expect(roomBelow()).toBe(276);
  });

  it("stays still for a field that isn't its own, like the search of the header", async () => {
    await render(
      <MainLayout>
        <Field />
      </MainLayout>,
    );
    await openKeyboard();
    expect(roomBelow()).toBe(24);

    await focus();
    expect(roomBelow()).toBe(300);

    await fireEvent(screen.getByLabelText("Nombre"), "blur");
    expect(roomBelow()).toBe(24);
  });

  it("forgets a field that went away while writing in it", async () => {
    const field = { isConnected: true };
    await render(
      <MainLayout>
        <Field />
      </MainLayout>,
    );
    await focus(field);
    await openKeyboard();

    field.isConnected = false;
    await closeKeyboard();
    await openKeyboard();
    expect(roomBelow()).toBe(24);
  });

  it("tells what is inside when someone is writing", async () => {
    await render(
      <MainLayout scroll={false} footer={<Field />}>
        <State />
      </MainLayout>,
    );
    await focus();
    expect(screen.getByText("reading")).toBeOnTheScreen();

    await openKeyboard();
    expect(screen.getByText("writing")).toBeOnTheScreen();
  });

  it("leaves it all to the system on an iPhone", async () => {
    jest.replaceProperty(Platform, "OS", "ios");
    await render(
      <MainLayout>
        <Field />
      </MainLayout>,
    );
    await focus();
    await send("keyboardWillShow", 336);
    expect(roomBelow()).toBe(24);
  });
});

describe("MainLayout on the tabs", () => {
  it("goes on under the floating bar, with room to scroll past it", async () => {
    await render(
      <BottomTabBarHeightContext value={0}>
        <MainLayout>
          <Text>El final</Text>
        </MainLayout>
      </BottomTabBarHeightContext>,
    );
    expect(roomBelow()).toBe(0);

    // In the tests, a scroll keeps the style of its content as a prop.
    const scroll = screen.getByText("El final").parent?.parent;
    const contentStyle = StyleSheet.flatten(scroll?.props.contentContainerStyle);
    expect(contentStyle.paddingBottom).toBe(24 + TAB_BAR_GAP + TAB_BAR_HEIGHT);
  });
});
