// client/src/components/__tests__/RequireAuth.test.jsx
import { screen } from "@testing-library/react";
import { test, expect, beforeEach } from "vitest";
import { RequireAuth } from "../RequireAuth";
import { renderWithProviders, signInAs } from "../../test-utils/render";

const guarded = (
  <RequireAuth>
    <p>Editor</p>
  </RequireAuth>
);

beforeEach(() => {
  localStorage.clear();
});

test("sends a signed-out visitor to /login", () => {
  renderWithProviders(guarded, { route: "/write" });

  expect(screen.getByTestId("location")).toHaveTextContent("/login");
  expect(screen.queryByText("Editor")).not.toBeInTheDocument();
});

test("renders the page for a signed-in user", () => {
  signInAs();
  renderWithProviders(guarded, { route: "/write" });

  expect(screen.getByText("Editor")).toBeInTheDocument();
  expect(screen.getByTestId("location")).toHaveTextContent("/write");
});
