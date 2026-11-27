import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks";
import { getPortalBasePath, ROUTES } from "./routePaths";

export default function ProtectedRoute({ allowedRole, children }) {
  const { user, isLoading } = useAuth();
  const params = useParams();

  if (isLoading) {
    return <p role="status" className="auth-loading">Checking your session…</p>;
  }

  if (!user) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  const userRole = user.role || "candidate";
  if (allowedRole && userRole !== allowedRole) {
    return <Navigate to={getPortalBasePath(user)} replace />;
  }

  const hasIncorrectSlug =
    (userRole === "candidate" &&
      params.candidateSlug !== (user.slug || "candidate")) ||
    (userRole === "hr" &&
      (params.companySlug !== (user.companySlug || "company") ||
        params.hrSlug !== (user.slug || "hr")));
  if (hasIncorrectSlug) {
    return <Navigate to={getPortalBasePath(user)} replace />;
  }

  return children;
}
