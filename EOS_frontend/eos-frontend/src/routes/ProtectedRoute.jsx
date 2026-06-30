import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({
  children,
  allowedRole,
}) {

  const { user } = useAuth();

  if (!user) {

    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  if (
    allowedRole &&
    user.role !== allowedRole
  ) {

    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  const firstLogin =
    localStorage.getItem(
      "firstLogin"
    );

  if (

    user.role ===
      "EMPLOYEE" &&

    firstLogin ===
      "true" &&

    window.location.pathname !==
      "/employee/profile"

  ) {

    return (
      <Navigate
        to="/employee/profile"
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;