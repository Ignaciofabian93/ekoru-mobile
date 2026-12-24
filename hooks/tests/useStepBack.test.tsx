import { act, fireEvent, screen } from "@testing-library/react-native";
import { router, Slot, Stack } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { useState } from "react";
import { Text } from "react-native";
import useStepBack from "../useStepBack";

function Wizard() {
  const [step, setStep] = useState(1);
  useStepBack(step > 1, () => setStep(step - 1));
  return <Text onPress={() => setStep(step + 1)}>{`step ${step}`}</Text>;
}

/** The app's shape: the wizard's own stack, over the tabs. */
const openWizard = async () => {
  await renderRouter(
    {
      _layout: () => <Stack />,
      "(tabs)/_layout": () => <Slot />,
      "(tabs)/index": () => <Text>home</Text>,
      "(publish)/_layout": () => <Stack />,
      "(publish)/create": Wizard,
      "(publish)/edit": () => <Text>another page</Text>,
    },
    { initialUrl: "/" },
  );
  await act(() => router.push("/(publish)/create"));
  await fireEvent.press(screen.getByText("step 1"));
  expect(screen.getByText("step 2")).toBeTruthy();
};

describe("useStepBack", () => {
  it("goes back a step, and leaves from the first one", async () => {
    await openWizard();
    await act(() => router.back());
    expect(screen.getByText("step 1")).toBeTruthy();
    await act(() => router.back());
    expect(screen.queryByText("step 1")).toBeNull();
    expect(screen.getByText("home")).toBeTruthy();
  });

  it("lets the menu and the publish button go home from any step", async () => {
    await openWizard();
    await act(() => router.dismissTo("/(tabs)"));
    expect(screen.queryByText("step 2")).toBeNull();
    expect(screen.getByText("home")).toBeTruthy();
  });

  it("lets the payment open its confirmation in its place", async () => {
    await openWizard();
    await act(() => router.replace("/(publish)/edit"));
    expect(screen.queryByText("step 2")).toBeNull();
    expect(screen.getByText("another page")).toBeTruthy();
  });
});
