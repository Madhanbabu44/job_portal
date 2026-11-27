import { Target } from 'reicon-react';
import { Bot, Puzzle, ClipboardList, GraduationCap, University, Laptop, Settings, Database, Palette, Cloud, FlaskConical } from 'lucide-react';

export const NAV_LINKS = [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how" },
    { label: "Jobs", href: "#jobs" },
    { label: "Stories", href: "#stories" },
];

export const STATS = [
    { value: "5,000+", label: "fresher jobs open" },
    { value: "1,200+", label: "companies hiring" },
    { value: "25,000", label: "freshers placed" },
    { value: "4.8/ 5", label: "rated by students"},
];

export const FEATURES = [
    { icon: <Target size={24} />, title: "Fresher-only jobs", text: "Every listing is 0 to 1 year, trainee or internship. No senior roles in your way." },
    { icon: <Bot size={24} />, title: "AI resume matcher", text: "Upload your resume and see a match score with the skills you are missing." },
    { icon: <Puzzle size={24} />, title: "Project-based profile", text: "Show projects, GitHub and certificates where experience would normally go." },
    { icon: <ClipboardList size={24} />, title: "Application tracker", text: "Follow every application from Applied to Shortlisted, Interview and Offer." },
    { icon: <GraduationCap size={24} />, title: "Interview prep", text: "Role-wise questions and quick mock quizzes before the big day." },
    { icon: <University size={24} />, title: "Campus and walk-in drives", text: "Find fresher hiring events near you and never miss a date." },
];

export const STEPS = [
    { title: "Build your profile", text: "Add your degree, skills, projects and resume in five minutes." },
    { title: "Get matched", text: "See jobs ranked by how well your skills fit each role." },
    { title: "Apply and track", text: "Apply in one click and watch your status change in real time." },
    { title: "Land the offer", text: "Practice with interview prep and join your first company." },
];

export const CATEGORIES = [
    { icon: <Laptop size={24} />, name: "Frontend", count: 820 },
    { icon: <Settings size={24} />, name: "Backend", count: 640 },
    { icon: <Database size={24} />, name: "Data and SQL", count: 410 },
    { icon: <Palette size={24} />, name: "UI / UX Design", count: 290 },
    { icon: <Cloud size={24} />, name: "Cloud and DevOps", count: 260 },
    { icon: <FlaskConical size={24} />, name: "Testing and QA", count: 350 },
];

export const JOBS = [
    { title: "Junior Frontend Developer", company: "Zoho", location: "Chennai", type: "Full-time", pay: "₹4 to 6 LPA", skills: ["React", "CSS", "JavaScript"], color: "#1d3fe0" },
    { title: "Trainee Full Stack Engineer", company: "Freshworks", location: "Chennai", type: "Trainee", pay: "₹5 to 7 LPA", skills: ["Node.js", "MongoDB", "React"], color: "#0e9f6e" },
    { title: "Associate Software Engineer", company: "Infosys", location: "Bengaluru", type: "Full-time", pay: "₹3.6 LPA", skills: ["Java", "SQL", "APIs"], color: "#7c3aed" },
    { title: "UI Developer Intern", company: "Kissflow", location: "Remote", type: "Internship", pay: "₹15K / month", skills: ["Figma", "HTML", "CSS"], color: "#e0561d" },
    { title: "Backend Developer Trainee", company: "Razorpay", location: "Bengaluru", type: "Trainee", pay: "₹6 to 8 LPA", skills: ["Express", "PostgreSQL", "AWS"], color: "#0b7285" },
    { title: "Graduate Engineer Trainee", company: "TCS", location: "Coimbatore", type: "Full-time", pay: "₹3.4 LPA", skills: ["JavaScript", "SQL", "Git"], color: "#b42318" },
];

export const TESTIMONIALS = [

    { name: "Priya S.", role: "Frontend Developer at Zoho", text: "The match score showed me I was missing TypeScript. I learned it in two weeks and got the offer." },
    { name: "Karthik R.", role: "Full Stack Trainee at Freshworks", text: "Every other portal asked for 2 years of experience. Here my projects were enough." },
    { name: "Divya M.", role: "QA Engineer at TCS", text: "The tracker kept me calm. I always knew which stage each company was at." },

];

export const FOOTER_COLUMNS = [
    { title: "For freshers", links: ["Browse jobs", "Resume matcher", "Interview prep", "Walk-in drives"] },
    { title: "For recruiters", links: ["Post a job", "Find talent", "Campus hiring", "Pricing"] },
    { title: "Company", links: ["About", "Contact", "Privacy", "Terms"] },

];