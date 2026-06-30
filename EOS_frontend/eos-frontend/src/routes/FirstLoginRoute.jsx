import { Navigate } from "react-router-dom";

function FirstLoginRoute({
  children,
}) {

  const firstLogin =
    localStorage.getItem(
      "firstLogin"
    );

  if (
    firstLogin === "true"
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

export default FirstLoginRoute;