// client/src/components/__tests__/NavBar.test.jsx
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { test, expect, beforeEach } from "vitest";
import { NavBar } from "../NavBar";
import { renderWithProviders, signInAs } from "../../test-utils/render";

beforeEach(() => {
  localStorage.clear();
});

test("shows Log in and Register, and no Write, when signed out", () => {
  renderWithProviders(<NavBar />, { path: "*" });

  expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
  expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute("href", "/register");
  expect(screen.queryByRole("link", { name: "Write" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Log out" })).not.toBeInTheDocument();
});

test("shows Write, the user's name and Log out when signed in", () => {
  signInAs({ id: "u1", displayName: "Alice" });
  renderWithProviders(<NavBar />, { path: "*" });

  expect(screen.getByRole("link", { name: "Write" })).toHaveAttribute("href", "/write");
  expect(screen.getByText("Signed in as Alice")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Log in" })).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Register" })).not.toBeInTheDocument();
});

test("Log out clears the stored token and user and switches back to the signed-out links", async () => {
  signInAs({ id: "u1", displayName: "Alice" });
  renderWithProviders(<NavBar />, { route: "/write", path: "*" });

  await userEvent.click(screen.getByRole("button", { name: "Log out" }));

  expect(localStorage.getItem("inkwell_access_token")).toBeNull();
  expect(localStorage.getItem("inkwell_user")).toBeNull();
  expect(screen.getByTestId("location")).toHaveTextContent(/^\/$/);
  expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
  expect(screen.queryByText(/signed in as/i)).not.toBeInTheDocument();
});
