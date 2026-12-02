// client/src/test-utils/render.jsx
//
// Renders a component inside the same providers App.jsx uses, starting at
// `route`. The component is mounted on `path` (default: the route itself);
// pass path "*" for something that stays on screen on every route, such
// as the NavBar.
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../components/AuthProvider";
import { LocationProbe } from "./LocationProbe";

export function renderWithProviders(ui, { route = "/", path = route } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <Routes>
          <Route path={path} element={ui} />
          {path !== "*" && <Route path="*" element={null} />}
        </Routes>
        <LocationProbe />
      </AuthProvider>
    </MemoryRouter>
  );
}

export function signInAs(user = { id: "u1", displayName: "Alice" }) {
  localStorage.setItem("inkwell_access_token", "test-token");
  localStorage.setItem("inkwell_user", JSON.stringify(user));
}
