// client/src/components/__tests__/RegisterForm.test.jsx
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, test, expect, beforeEach, afterEach } from "vitest";
import { RegisterForm } from "../RegisterForm";
import { renderWithProviders } from "../../test-utils/render";

const fetchMock = vi.fn();

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function fillForm({ displayName = "Alice", email = "alice@example.com", password = "correcthorse" } = {}) {
  await userEvent.type(screen.getByLabelText(/display name/i), displayName);
  await userEvent.type(screen.getByLabelText(/email/i), email);
  await userEvent.type(screen.getByLabelText(/password/i), password);
  await userEvent.click(screen.getByRole("button", { name: /register/i }));
}

test("registers, signs the user in and goes to the feed", async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    status: 201,
    json: async () => ({
      accessToken: "new-token",
      refreshToken: "new-refresh",
      user: { id: "u1", displayName: "Alice" },
    }),
  });

  renderWithProviders(<RegisterForm />, { route: "/register" });
  await fillForm();

  expect(await screen.findByTestId("location")).toHaveTextContent(/^\/$/);
  expect(localStorage.getItem("inkwell_access_token")).toBe("new-token");
  expect(JSON.parse(localStorage.getItem("inkwell_user"))).toEqual({ id: "u1", displayName: "Alice" });

  expect(fetchMock).toHaveBeenCalledWith("/api/auth/register", expect.objectContaining({ method: "POST" }));
  const sentBody = JSON.parse(fetchMock.mock.calls[0][1].body);
  expect(sentBody).toEqual({ displayName: "Alice", email: "alice@example.com", password: "correcthorse" });
});

test("shows the server's error message on the form", async () => {
  fetchMock.mockResolvedValue({
    ok: false,
    status: 400,
    json: async () => ({
      error: { code: "EMAIL_ALREADY_REGISTERED", message: "This email is already registered." },
    }),
  });

  renderWithProviders(<RegisterForm />, { route: "/register" });
  await fillForm();

  expect(await screen.findByRole("alert")).toHaveTextContent("This email is already registered.");
  expect(screen.getByTestId("location")).toHaveTextContent("/register");
  expect(localStorage.getItem("inkwell_access_token")).toBeNull();
});

test("rejects a password shorter than 8 characters without calling the server", async () => {
  renderWithProviders(<RegisterForm />, { route: "/register" });
  await fillForm({ password: "1234567" });

  expect(await screen.findByRole("alert")).toHaveTextContent(/at least 8 characters/i);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("accepts an 8-character password", async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    status: 201,
    json: async () => ({ accessToken: "t", user: { id: "u1", displayName: "Alice" } }),
  });

  renderWithProviders(<RegisterForm />, { route: "/register" });
  await fillForm({ password: "12345678" });

  expect(await screen.findByTestId("location")).toHaveTextContent(/^\/$/);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
