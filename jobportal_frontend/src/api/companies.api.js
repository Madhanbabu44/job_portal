import { apiClient } from "./client";
import { COMPANIES } from "./data/companies";

const CUSTOM_COMPANIES_KEY = "freshhire_custom_companies";

export const companiesApi = {
  getAllCompanies() {
    const overrides = apiClient.get(CUSTOM_COMPANIES_KEY, []);
    const byId = new Map(COMPANIES.map((c) => [c.id, c]));
    overrides.forEach((c) => byId.set(c.id, c));
    return Array.from(byId.values());
  },

  getCompanyById(id) {
    return this.getAllCompanies().find((c) => String(c.id) === String(id)) || null;
  },

  saveCompany(company) {
    const overrides = apiClient.get(CUSTOM_COMPANIES_KEY, []);
    const id = company.id || Date.now();
    const saved = { ...company, id };
    const exists = overrides.some((c) => c.id === id);
    const next = exists
      ? overrides.map((c) => (c.id === id ? saved : c))
      : [saved, ...overrides];
    apiClient.set(CUSTOM_COMPANIES_KEY, next);
    return saved;
  },
};
