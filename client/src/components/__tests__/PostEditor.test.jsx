// client/src/components/__tests__/PostEditor.test.jsx
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, test, expect, beforeEach, afterEach } from "vitest";
import { PostEditor } from "../PostEditor";
import { renderWithProviders, signInAs } from "../../test-utils/render";

const fetchMock = vi.fn();

beforeEach(() => {
  localStorage.clear();
  signInAs({ id: "u1", displayName: "Alice" });
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("shows an error message anchored to the form when publish fails", async () => {
  fetchMock.mockResolvedValue({
    ok: false,
    json: async () => ({
      error: { message: "Title is required." },
    }),
  });

  renderWithProviders(<PostEditor />, { route: "/write" });

  await userEvent.type(screen.getByLabelText(/body/i), "Some content");
  await userEvent.click(screen.getByRole("button", { name: /publish/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Title is required.");
});

test("sends the token but never an authorId in the request body", async () => {
  fetchMock.mockResolvedValue({ ok: true, status: 201, json: async () => ({}) });

  renderWithProviders(<PostEditor />, { route: "/write" });

  await userEvent.type(screen.getByLabelText(/title/i), "Hello");
  await userEvent.type(screen.getByLabelText(/body/i), "World");
  await userEvent.click(screen.getByRole("button", { name: /publish/i }));

  expect(await screen.findByTestId("location")).toHaveTextContent(/^\/$/);
  const [, options] = fetchMock.mock.calls[0];
  expect(options.headers.Authorization).toBe("Bearer test-token");
  expect(JSON.parse(options.body)).toEqual({ title: "Hello", body: "World" });
});

test("signs out and goes to /login when the token has expired (401)", async () => {
  fetchMock.mockResolvedValue({
    ok: false,
    status: 401,
    json: async () => ({
      error: { code: "UNAUTHENTICATED", message: "Invalid or expired token." },
    }),
  });

  renderWithProviders(<PostEditor />, { route: "/write" });

  await userEvent.type(screen.getByLabelText(/title/i), "Hello");
  await userEvent.type(screen.getByLabelText(/body/i), "World");
  await userEvent.click(screen.getByRole("button", { name: /publish/i }));

  expect(await screen.findByTestId("location")).toHaveTextContent("/login");
  expect(localStorage.getItem("inkwell_access_token")).toBeNull();
  expect(localStorage.getItem("inkwell_user")).toBeNull();
});
