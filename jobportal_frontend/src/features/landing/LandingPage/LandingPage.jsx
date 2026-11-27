import { useState } from "react";
import Navbar from "../Navbar/Navbar";
import Hero from "../Hero/Hero";
import Stats from "../Stats/Stats";
import Features from "../Features/Feature";
import HowItWorks from "../HowItWorks/HowItWorks";
import Categories from "../Categories/Categories";
import FeaturedJobs from "../FeaturedJobs/FeatureJobs";
import Testimonials from "../Testimonials/Testmonials";
import CTA from "../CTA/CTA";
import Footer from "../Footer/Footer";
import AuthModal from "../../../components/common/AuthModal/AuthModal";

export default function LandingPage({ onAuthSuccess }) {
    const [authMode, setAuthMode] = useState(null); // null | "login" | "signup"
    const [jobFilter, setJobFilter] = useState({
        query: "",
        location: "",
        type: "All",
        category: "",
    });

    const scrollToJobs = () => {
        document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth" });
    };

    const handleHeroSearch = ({ query, location }) => {
        setJobFilter((prev) => ({
            ...prev,
            query: query ?? prev.query,
            location: location ?? prev.location,
            category: "",
        }));
        scrollToJobs();
    };

    const handleCategorySelect = (category) => {
        setJobFilter((prev) => ({
            ...prev,
            category: prev.category === category ? "" : category,
            query: "",
        }));
        scrollToJobs();
    };

    return (
        <>
            <Navbar onLogin={() => setAuthMode("login")} onSignup={() => setAuthMode("signup")} />
            <main>
                <Hero onSearch={handleHeroSearch} />
                <Stats />
                <Features />
                <HowItWorks />
                <Categories
                    selectedCategory={jobFilter.category}
                    onSelectCategory={handleCategorySelect}
                />
                <FeaturedJobs
                    filter={jobFilter}
                    onFilterChange={setJobFilter}
                    onApplyClick={() => setAuthMode("signup")}
                />
                <Testimonials />
                <CTA onSignup={() => setAuthMode("signup")} />
            </main>
            <Footer />
            {authMode && <AuthModal mode={authMode} onClose={() => setAuthMode(null)} onSwitch={setAuthMode} onSuccess={onAuthSuccess} />}
        </>
    );
}