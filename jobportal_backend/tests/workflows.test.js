"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_http_1 = require("node:http");
const node_test_1 = require("node:test");
const mongoose_1 = __importDefault(require("mongoose"));
const testUri = process.env.MONGODB_TEST_URI;
if (!testUri || !new URL(testUri).pathname.replace(/^\//, "").endsWith("_test")) {
    throw new Error("Set MONGODB_TEST_URI to a dedicated database whose name ends with _test");
}
let server;
let baseUrl;
let candidateCookie;
let hrCookie;
let joinedHrCookie;
let secondHrCookie;
let jobId;
let applicationId;
let companyId;
const unique = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
(0, node_test_1.before)(async () => {
    process.env.MONGODB_URI = testUri;
    process.env.JWT_SECRET = "workflow-test-secret-that-is-long-enough";
    process.env.JWT_EXPIRES_IN = "15m";
    process.env.CLIENT_URL = "http://localhost:5173";
    process.env.NODE_ENV = "test";
    await mongoose_1.default.connect(testUri);
    await mongoose_1.default.connection.dropDatabase();
    const { app, attachSocketServer } = await Promise.resolve().then(() => __importStar(require("../src/app")));
    server = (0, node_http_1.createServer)(app);
    attachSocketServer(server);
    await new Promise((resolve) => server.listen(0, resolve));
    const address = server.address();
    if (!address || typeof address === "string")
        throw new Error("Test HTTP server failed to start");
    baseUrl = `http://127.0.0.1:${address.port}`;
});
(0, node_test_1.after)(async () => {
    if (server?.listening)
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    await mongoose_1.default.connection.dropDatabase();
    await mongoose_1.default.disconnect();
});
async function call(path, options = {}) {
    const headers = { Origin: "http://localhost:5173" };
    if (options.body !== undefined)
        headers["Content-Type"] = "application/json";
    if (options.cookie)
        headers.Cookie = options.cookie;
    return fetch(`${baseUrl}${path}`, {
        method: options.method ?? "GET",
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });
}
function sessionCookie(response) {
    const value = response.headers.get("set-cookie");
    strict_1.default.ok(value, "registration response must set the HTTP-only session cookie");
    return value.split(";")[0];
}
(0, node_test_1.test)("candidate and HR job-to-application workflow stays tenant-isolated", async () => {
    const candidateResponse = await call("/api/auth/register/candidate", {
        method: "POST",
        body: {
            fullName: "Test Candidate",
            email: `candidate-${unique}@example.test`,
            password: "StrongPassword123",
            skills: ["TypeScript", "Node.js"]
        }
    });
    strict_1.default.equal(candidateResponse.status, 201);
    candidateCookie = sessionCookie(candidateResponse);
    const loginResponse = await call("/api/auth/login", {
        method: "POST",
        body: {
            email: `candidate-${unique}@example.test`,
            password: "StrongPassword123"
        }
    });
    strict_1.default.equal(loginResponse.status, 200);
    candidateCookie = sessionCookie(loginResponse);
    const restoredSession = await call("/api/auth/me", { cookie: candidateCookie });
    strict_1.default.equal((await restoredSession.json()).user.role, "candidate");
    const hrResponse = await call("/api/auth/register/hr", {
        method: "POST",
        body: {
            fullName: "Test Recruiter",
            email: `hr-${unique}@example.test`,
            password: "StrongPassword123",
            companyName: "Workflow Test Company",
            industry: "Software",
            headquarters: "Remote",
            companySize: "11-50"
        }
    });
    strict_1.default.equal(hrResponse.status, 201);
    hrCookie = sessionCookie(hrResponse);
    const hrPayload = await hrResponse.json();
    companyId = hrPayload.company.id;
    strict_1.default.equal(typeof hrPayload.companyJoinCode, "string");
    const joinedHr = await call("/api/auth/register/hr", {
        method: "POST",
        body: {
            fullName: "Second Recruiter",
            email: `second-hr-${unique}@example.test`,
            password: "StrongPassword123",
            companyId,
            companyJoinCode: hrPayload.companyJoinCode
        }
    });
    strict_1.default.equal(joinedHr.status, 201);
    joinedHrCookie = sessionCookie(joinedHr);
    const joinedCompany = await call("/api/hr/company", { cookie: joinedHrCookie });
    strict_1.default.equal((await joinedCompany.json()).company._id, companyId);
    const otherHr = await call("/api/auth/register/hr", {
        method: "POST",
        body: {
            fullName: "Unrelated Recruiter",
            email: `other-hr-${unique}@example.test`,
            password: "StrongPassword123",
            companyName: "Other Test Company",
            industry: "Design",
            headquarters: "Remote",
            companySize: "1-10"
        }
    });
    strict_1.default.equal(otherHr.status, 201);
    secondHrCookie = sessionCookie(otherHr);
    const jobResponse = await call("/api/jobs", {
        method: "POST",
        cookie: hrCookie,
        body: {
            title: "Junior Software Engineer",
            description: "Build and maintain reliable web applications with the engineering team.",
            location: "Remote",
            workMode: "Remote",
            salaryMin: 5,
            salaryMax: 8,
            skills: ["TypeScript", "Node.js"],
            responsibilities: ["Build API features"],
            perks: ["Health insurance"],
            experienceLevel: "Entry level",
            jobType: "Full-time",
            employmentType: "Permanent",
            deadline: new Date(Date.now() + 86_400_000).toISOString(),
            status: "Published"
        }
    });
    strict_1.default.equal(jobResponse.status, 201);
    const jobPayload = await jobResponse.json();
    jobId = jobPayload.job._id;
    const feed = await call("/api/jobs?search=Junior%20Software");
    strict_1.default.equal(feed.status, 200);
    strict_1.default.equal((await feed.json()).jobs.length, 1);
    const application = await call(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        cookie: candidateCookie,
        body: { note: "I am interested in this role." }
    });
    strict_1.default.equal(application.status, 201);
    applicationId = (await application.json()).application._id;
    const companyFeed = await call("/api/companies");
    const listedCompanies = (await companyFeed.json()).companies;
    strict_1.default.ok(listedCompanies.some((company) => company._id === companyId));
    const followResponse = await call(`/api/companies/${companyId}/follow`, {
        method: "POST",
        cookie: candidateCookie
    });
    strict_1.default.equal(followResponse.status, 201);
    const followingResponse = await call("/api/companies/following", { cookie: candidateCookie });
    strict_1.default.ok((await followingResponse.json()).companyIds.includes(companyId));
    const followersResponse = await call("/api/hr/followers", { cookie: hrCookie });
    strict_1.default.equal((await followersResponse.json()).followers[0].candidate.email, `candidate-${unique}@example.test`);

    const profileUpdate = await call("/api/candidates/me/profile", {
        method: "PATCH",
        cookie: candidateCookie,
        body: {
            headline: "Junior software engineer",
            phone: "+1 555 0100",
            location: "Remote",
            about: "A candidate profile shared with hiring teams.",
            degree: "BSc Computer Science",
            college: "Example University",
            year: "2025",
            cgpa: "3.8",
            skills: ["TypeScript", "Node.js"],
            projects: [{ name: "Portfolio", description: "A portfolio project", url: "https://example.test/project" }],
            github: "https://github.com/example",
            linkedin: "https://linkedin.com/in/example",
            photo: "data:image/png;base64,AAAA"
        }
    });
    strict_1.default.equal(profileUpdate.status, 200);
    strict_1.default.equal((await profileUpdate.json()).profile.candidateProfile.headline, "Junior software engineer");

    const resumeData = Buffer.from("%PDF-1.4\nworkflow test resume");
    const resumeUpload = await fetch(`${baseUrl}/api/candidates/me/resume`, {
        method: "PUT",
        headers: {
            Origin: "http://localhost:5173",
            Cookie: candidateCookie,
            "Content-Type": "application/pdf",
            "X-Resume-Filename": encodeURIComponent("candidate-resume.pdf")
        },
        body: resumeData
    });
    strict_1.default.equal(resumeUpload.status, 200);
    const applicantProfile = await call(`/api/hr/applicants/${applicationId}/profile`, { cookie: hrCookie });
    const fullProfile = (await applicantProfile.json()).profile;
    strict_1.default.equal(fullProfile.candidateProfile.college, "Example University");
    strict_1.default.equal(fullProfile.candidateProfile.resumeFileName, "candidate-resume.pdf");
    strict_1.default.equal(fullProfile.candidateProfile.photo, undefined);
    const applicantResume = await call(`/api/hr/applicants/${applicationId}/resume`, { cookie: hrCookie });
    strict_1.default.equal(applicantResume.status, 200);
    strict_1.default.deepEqual(Buffer.from(await applicantResume.arrayBuffer()), resumeData);
    const unrelatedResume = await call(`/api/hr/applicants/${applicationId}/resume`, { cookie: secondHrCookie });
    strict_1.default.equal(unrelatedResume.status, 404);

    const draftPost = await call("/api/hr/posts", {
        method: "POST",
        cookie: hrCookie,
        body: { title: "Draft hiring update", body: "This company update is saved as a draft.", status: "Draft" }
    });
    strict_1.default.equal(draftPost.status, 201);
    const publishedPost = await call("/api/hr/posts", {
        method: "POST",
        cookie: hrCookie,
        body: { title: "Published hiring update", body: "This published company update is visible to candidates." }
    });
    strict_1.default.equal(publishedPost.status, 201);
    const feedbackPost = await call("/api/community/posts", {
        method: "POST",
        cookie: candidateCookie,
        body: {
            companyId,
            role: "Junior Software Engineer",
            outcome: "Selected",
            difficulty: "Medium",
            title: "Interview experience",
            body: "The interview covered projects, JavaScript fundamentals, and practical problem solving."
        }
    });
    strict_1.default.equal(feedbackPost.status, 201);
    const communityFeed = await call("/api/community/posts", { cookie: candidateCookie });
    const visiblePosts = (await communityFeed.json()).posts;
    strict_1.default.ok(visiblePosts.some((post) => post.title === "Interview experience"));
    strict_1.default.ok(visiblePosts.some((post) => post.title === "Published hiring update"));
    strict_1.default.ok(!visiblePosts.some((post) => post.title === "Draft hiring update"));

    const duplicate = await call(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        cookie: candidateCookie,
        body: {}
    });
    strict_1.default.equal(duplicate.status, 409);
    const wrongRole = await call("/api/hr/applicants", { cookie: candidateCookie });
    strict_1.default.equal(wrongRole.status, 403);
    const statusUpdate = await call(`/api/applications/${applicationId}/status`, {
        method: "PATCH",
        cookie: hrCookie,
        body: { status: "Shortlisted" }
    });
    strict_1.default.equal(statusUpdate.status, 200);
    const candidateApplications = await call("/api/applications", { cookie: candidateCookie });
    const candidatePayload = await candidateApplications.json();
    strict_1.default.equal(candidatePayload.applications[0].status, "Shortlisted");
    const notifications = await call("/api/notifications", { cookie: candidateCookie });
    const notificationPayload = await notifications.json();
    strict_1.default.equal(notificationPayload.notifications[0].type, "status_update");
    const isolated = await call(`/api/applications/${applicationId}/status`, {
        method: "PATCH",
        cookie: secondHrCookie,
        body: { status: "Interview" }
    });
    strict_1.default.equal(isolated.status, 404);
});
