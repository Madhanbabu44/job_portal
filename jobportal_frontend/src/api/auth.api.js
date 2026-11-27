import { ApiError, apiRequest } from "./http";

async function toPortalUser(user, company) {
  let companyProfile = company;
  if (user.role === "hr" && !companyProfile) {
    const response = await apiRequest("/hr/company");
    companyProfile = response.company;
  }
  return {
    ...user,
    username: user.email,
    name: user.fullName,
    companyName: companyProfile?.companyName,
    companySlug: companyProfile?.companySlug,
  };
}

export const authApi = {
  async getSession() {
    try {
      const { user } = await apiRequest("/auth/me");
      return await toPortalUser(user);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },

  async login(email, password) {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: { email: email.trim().toLowerCase(), password },
    });
    return { ...response, user: await toPortalUser(response.user) };
  },

  async signup({ role, fullName, email, password, companyName, industry, headquarters, companySize }) {
    const isHr = role === "recruiter";
    const response = await apiRequest(isHr ? "/auth/register/hr" : "/auth/register/candidate", {
      method: "POST",
      body: isHr
        ? { fullName, email, password, companyName, industry, headquarters, companySize }
        : { fullName, email, password },
    });
    return {
      ...response,
      user: await toPortalUser(response.user, response.company),
    };
  },

  async logout() {
    await apiRequest("/auth/logout", { method: "POST" });
  },
};
