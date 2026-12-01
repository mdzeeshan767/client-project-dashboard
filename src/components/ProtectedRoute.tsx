
import { Outlet } from "react-router-dom";

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

const ProtectedRoute = ({
  allowedRoles: _allowedRoles,
}: ProtectedRouteProps) => {
  // Demo mode: allow access to all application routes.
  // Authentication and role checks are disabled.
  return <Outlet />;
};

export default ProtectedRoute;
