import { act, fireEvent, screen } from "@testing-library/react-native";
import { router, Stack } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { Text } from "react-native";
import RegisterForm from "../ui/RegisterForm";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "es-CL" } }),
  initReactI18next: { type: "3rdParty", init: jest.fn() },
}));
jest.mock("@apollo/client/react", () => ({
  useQuery: () => ({}),
  useMutation: () => [jest.fn(), { loading: false }],
}));

describe("RegisterForm", () => {
  it("goes back a step with the phone's Back, and leaves from the first one", async () => {
    const { getPathname } = await renderRouter(
      { _layout: () => <Stack />, index: () => <Text>home</Text>, "(auth)/register": RegisterForm },
      { initialUrl: "/" },
    );
    await act(() => router.push("/(auth)/register"));
    await fireEvent.press(screen.getByText("common.continue"));
    expect(screen.getByText("detailsTitle")).toBeTruthy();

    await act(() => router.back());
    expect(screen.getByText("accountTypeTitle")).toBeTruthy();
    expect(getPathname()).toBe("/register");

    await act(() => router.back());
    expect(getPathname()).toBe("/");
  });
});
