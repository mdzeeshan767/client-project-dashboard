import { Navigate, Outlet } from "react-router-dom";

import {
  getUser,
  isAuthenticated,
} from "../utils/auth";

interface Props {
  allowedRoles?: string[];
}

const ProtectedRoute = ({
  allowedRoles,
}: Props) => {
  const authenticated = isAuthenticated();
  const user = getUser();

  if (!authenticated) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  if (
    allowedRoles &&
    user &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;