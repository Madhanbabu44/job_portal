import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import Hero from "../Hero/Hero";
import Categories from "../Categories/Categories";
import FeaturedJobs from "../FeaturedJobs/FeatureJobs";
import HowItWorks from "../HowItWorks/HowItWorks";
import Features from "../Features/Feature";
import Stats from "../Stats/Stats";
import Testimonials from "../Testimonials/Testmonials";
import CTA from "../CTA/CTA";
import Footer from "../Footer/Footer";
import { ROUTES } from "../../../routes/routePaths";

export default function LandingPage() {
    const navigate = useNavigate();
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
            <Navbar onLogin={() => navigate(ROUTES.LOGIN)} onSignup={() => navigate(ROUTES.SIGNUP)} />
            <main>
                <Hero onSearch={handleHeroSearch} />
                <Categories
                    selectedCategory={jobFilter.category}
                    onSelectCategory={handleCategorySelect}
                />
                <FeaturedJobs
                    filter={jobFilter}
                    onFilterChange={setJobFilter}
                    onApplyClick={() => navigate(ROUTES.SIGNUP)}
                />
                <Stats />
                <HowItWorks />
                <Features />
                <Testimonials />
                <CTA onSignup={() => navigate(ROUTES.SIGNUP)} />
            </main>
            <Footer />
        </>
    );
}
