export const matchScore = (jobSkills, mySkills) => {
  const mine = mySkills.map((s) => s.toLowerCase());
  const have = jobSkills.filter((s) => mine.includes(s.toLowerCase()));
  const missing = jobSkills.filter((s) => !have.includes(s));
  return { score: Math.round((have.length / jobSkills.length) * 100), have, missing };
};

export const postedLabel = (days) => (days === 0 ? "Posted today" : days === 1 ? "Posted 1 day ago" : `Posted ${days} days ago`);