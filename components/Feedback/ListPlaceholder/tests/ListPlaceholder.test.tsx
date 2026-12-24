import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { fireEvent, render, screen } from "@testing-library/react-native";

import ListPlaceholder from "../ListPlaceholder";

jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const onRetry = jest.fn();

const show = (props: { loading?: boolean; error?: unknown; errorTitle?: string }) =>
  render(<ListPlaceholder {...props} onRetry={onRetry} empty={{ title: "Nothing here" }} />);

const apiError = (code: string) =>
  new CombinedGraphQLErrors({ errors: [{ message: code, extensions: { code } }] });

describe("ListPlaceholder", () => {
  it("says there is nothing only when the API answered so", async () => {
    await show({});
    expect(screen.getByText("Nothing here")).toBeTruthy();
  });

  it("takes a missing item as nothing, not as a failure", async () => {
    await show({ error: apiError("NOT_FOUND") });
    expect(screen.getByText("Nothing here")).toBeTruthy();
  });

  it.each([
    ["the connection", new Error("fetch failed: no connection")],
    ["the API", apiError("INTERNAL_SERVER_ERROR")],
  ])("offers to try again when %s fails", async (_, error) => {
    await show({ error });
    expect(screen.queryByText("Nothing here")).toBeNull();

    await fireEvent.press(screen.getByText("common.retry"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("waits while it loads", async () => {
    await show({ loading: true, error: new Error("the last try") });
    expect(screen.getByLabelText("common.loading")).toBeTruthy();
  });
});

afterEach(() => jest.clearAllMocks());
