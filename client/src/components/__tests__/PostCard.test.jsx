// client/src/components/__tests__/PostCard.test.jsx
import { render, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import { PostCard } from "../PostCard";

const post = {
  id: "p1",
  title: "Hello, Inkwell",
  body: "My first post.",
  publishedAt: "2026-03-14T12:00:00.000Z",
  author: { id: "u1", displayName: "Alice" },
};

test("shows the author's display name", () => {
  render(<PostCard post={post} />);

  expect(screen.getByText("By Alice")).toBeInTheDocument();
});

test("shows the publish date in a machine-readable <time> element", () => {
  const { container } = render(<PostCard post={post} />);

  const time = container.querySelector("time");
  expect(time).toHaveAttribute("dateTime", "2026-03-14T12:00:00.000Z");
  expect(time).toHaveTextContent(/2026/);
  expect(time).toHaveTextContent(/14/);
});
