import { useOutletContext } from "react-router-dom";

// Shared candidate data (profile, saved jobs, applications, actions) provided by CandidateApp
export default function useCandidate() {
  return useOutletContext();
}
