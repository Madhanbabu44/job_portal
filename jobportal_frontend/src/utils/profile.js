const trimmed = (value) => (typeof value === "string" ? value.trim() : "");

export const profileChecklist = (profile = {}) => [
  { label: "Add a profile photo", done: Boolean(profile.photo) },
  { label: "Add a headline", done: Boolean(trimmed(profile.headline)) },
  {
    label: "Add phone and location",
    done: Boolean(trimmed(profile.phone) && trimmed(profile.location)),
  },
  { label: "Write an about section", done: trimmed(profile.about).length >= 30 },
  {
    label: "Add education details",
    done: Boolean(trimmed(profile.degree) && trimmed(profile.college)),
  },
  { label: "Add at least 5 skills", done: Array.isArray(profile.skills) && profile.skills.length >= 5 },
  { label: "Add a project", done: Array.isArray(profile.projects) && profile.projects.length >= 1 },
  {
    label: "Add GitHub or LinkedIn",
    done: Boolean(trimmed(profile.github) || trimmed(profile.linkedin)),
  },
  { label: "Upload your resume", done: Boolean(profile.resume) },
];

export const profilePercent = (p) => {
  const list = profileChecklist(p);
  return Math.round((list.filter((i) => i.done).length / list.length) * 100);
};
