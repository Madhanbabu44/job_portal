export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  CANDIDATE: "/candidate/:candidateSlug",
  HR: "/hr/:companySlug/:hrSlug",
};

export function getPortalBasePath(user) {
  if (user?.role === "hr") {
    return `/hr/${user.companySlug || "company"}/${user.slug || "hr"}`;
  }
  return `/candidate/${user?.slug || "candidate"}`;
}

export function getPortalPath(user, child = "") {
  const suffix = child.replace(/^\/+|\/+$/g, "");
  return suffix ? `${getPortalBasePath(user)}/${suffix}` : getPortalBasePath(user);
}
