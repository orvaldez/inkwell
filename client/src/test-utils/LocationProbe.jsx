// client/src/test-utils/LocationProbe.jsx
//
// Shows the current path so tests can assert where a navigation ended up.
import { useLocation } from "react-router-dom";

export function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}
