import { act, fireEvent, screen } from "@testing-library/react-native";
import { router, Stack } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { Text } from "react-native";
import useAppRouter from "../useAppRouter";

let finishSaving: () => void;

function Form() {
  const { back } = useAppRouter();
  const save = async () => {
    await new Promise<void>((resolve) => (finishSaving = resolve));
    back();
  };
  return <Text onPress={() => void save()}>save</Text>;
}

/** Home, their listings over it and, over both, a form that goes back once it has saved. */
const openForm = async () => {
  const { getPathname } = await renderRouter(
    {
      _layout: () => <Stack />,
      index: () => <Text>home</Text>,
      "(profile)/listings": () => <Text>listings</Text>,
      "(publish)/edit": Form,
    },
    { initialUrl: "/" },
  );
  await act(() => router.push("/(profile)/listings"));
  await act(() => router.push("/(publish)/edit"));
  await fireEvent.press(screen.getByText("save"));
  return getPathname;
};

describe("useAppRouter", () => {
  it("goes back once a form has saved", async () => {
    const getPathname = await openForm();
    await act(async () => finishSaving());
    expect(getPathname()).toBe("/listings");
  });

  it("doesn't go back twice when they left while it was saving", async () => {
    const getPathname = await openForm();
    await act(() => router.back());
    expect(getPathname()).toBe("/listings");
    await act(async () => finishSaving());
    expect(getPathname()).toBe("/listings");
  });
});
