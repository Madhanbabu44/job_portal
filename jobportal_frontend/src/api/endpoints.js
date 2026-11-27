export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    SIGNUP: "/auth/signup",
    ME: "/auth/me",
  },
  JOBS: {
    LIST: "/jobs",
    DETAIL: (id) => `/jobs/${id}`,
    CREATE: "/jobs",
    UPDATE: (id) => `/jobs/${id}`,
    DELETE: (id) => `/jobs/${id}`,
  },
  COMPANIES: {
    LIST: "/companies",
    DETAIL: (id) => `/companies/${id}`,
    UPSERT: "/companies",
  },
  APPLICATIONS: {
    LIST: "/applications",
    SUBMIT: "/applications",
    STATUS: (id) => `/applications/${id}/status`,
  },
};
