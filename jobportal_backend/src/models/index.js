"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordResetToken = exports.CommunityPost = exports.Notification = exports.SavedJob = exports.CompanyFollow = exports.Application = exports.Job = exports.Company = exports.User = void 0;
const mongoose_1 = require("mongoose");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const educationSchema = new mongoose_1.Schema({ institution: String, degree: String, field: String, startYear: Number, endYear: Number }, { _id: false });
const projectSchema = new mongoose_1.Schema({ name: String, description: String, url: String }, { _id: false });
const userSchema = new mongoose_1.Schema({
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["candidate", "hr"], required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    companyId: { type: mongoose_1.Types.ObjectId, ref: "Company" },
    isActive: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0 },
    candidateProfile: {
        headline: { type: String, default: "" },
        phone: { type: String, default: "" },
        location: { type: String, default: "" },
        about: { type: String, default: "" },
        degree: { type: String, default: "" },
        college: { type: String, default: "" },
        year: { type: String, default: "" },
        cgpa: { type: String, default: "" },
        skills: { type: [String], default: [] },
        education: { type: [educationSchema], default: [] },
        projects: { type: [projectSchema], default: [] },
        github: { type: String, default: "" },
        linkedin: { type: String, default: "" },
        portfolio: { type: String, default: "" },
        photo: { type: String, default: "" },
        resumeSummary: { type: String, default: "" },
        resumeFileName: { type: String, default: "" },
        resumeContentType: { type: String, default: "" },
        resumeData: { type: Buffer, select: false }
    },
    hrRole: { type: String, default: "Recruiter" }
}, { timestamps: true });
userSchema.pre("save", async function hashPassword() {
    if (this.isModified("passwordHash")) {
        this.passwordHash = await bcryptjs_1.default.hash(this.passwordHash, 12);
    }
});
const companySchema = new mongoose_1.Schema({
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    companySlug: { type: String, required: true, unique: true, index: true },
    industry: { type: String, required: true },
    headquarters: { type: String, required: true },
    companySize: { type: String, required: true },
    description: { type: String, default: "" },
    logo: { type: String, default: "" },
    website: { type: String, default: "" },
    perks: { type: [String], default: [] },
    hrContactName: { type: String, default: "" },
    hrContactRole: { type: String, default: "" },
    hrContactEmail: { type: String, default: "" },
    hrContactPhone: { type: String, default: "" },
    hrJoinCodeHash: { type: String, select: false }
}, { timestamps: true });
const jobSchema = new mongoose_1.Schema({
    companyId: { type: mongoose_1.Types.ObjectId, ref: "Company", required: true, index: true },
    postedBy: { type: mongoose_1.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true },
    location: { type: String, required: true },
    workMode: { type: String, enum: ["On-site", "Hybrid", "Remote"], required: true },
    salaryMin: { type: Number, required: true, min: 0 },
    salaryMax: { type: Number, required: true, min: 0 },
    skills: { type: [String], default: [] },
    responsibilities: { type: [String], default: [] },
    perks: { type: [String], default: [] },
    experienceLevel: { type: String, required: true },
    jobType: { type: String, required: true },
    employmentType: { type: String, required: true },
    deadline: { type: Date, required: true },
    status: { type: String, enum: ["Draft", "Published", "Closed"], default: "Draft", index: true }
}, { timestamps: true });
jobSchema.index({ title: "text", description: "text", skills: "text", location: "text" });
const statusHistorySchema = new mongoose_1.Schema({
    status: { type: String, enum: ["Applied", "Shortlisted", "Interview", "Offer", "Rejected"], required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: mongoose_1.Types.ObjectId, ref: "User" },
    note: { type: String, default: "" }
}, { _id: false });
const applicationSchema = new mongoose_1.Schema({
    candidateId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true },
    jobId: { type: mongoose_1.Types.ObjectId, ref: "Job", required: true },
    companyId: { type: mongoose_1.Types.ObjectId, ref: "Company", required: true },
    candidateName: { type: String, required: true },
    candidateEmail: { type: String, required: true },
    skills: { type: [String], default: [] },
    note: { type: String, maxlength: 2000, default: "" },
    interviewAt: { type: Date },
    interviewDetails: { type: String, maxlength: 2000, default: "" },
    status: { type: String, enum: ["Applied", "Shortlisted", "Interview", "Offer", "Rejected"], default: "Applied" },
    statusHistory: { type: [statusHistorySchema], default: [] }
}, { timestamps: true });
applicationSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });
applicationSchema.index({ companyId: 1, status: 1 });
const companyFollowSchema = new mongoose_1.Schema({ candidateId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true }, companyId: { type: mongoose_1.Types.ObjectId, ref: "Company", required: true } }, { timestamps: true });
companyFollowSchema.index({ candidateId: 1, companyId: 1 }, { unique: true });
const savedJobSchema = new mongoose_1.Schema({ candidateId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true }, jobId: { type: mongoose_1.Types.ObjectId, ref: "Job", required: true } }, { timestamps: true });
savedJobSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });
const notificationSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true, index: true },
    text: { type: String, required: true },
    link: { type: String, required: true },
    type: { type: String, enum: ["job_alert", "status_update"], required: true },
    read: { type: Boolean, default: false }
}, { timestamps: { createdAt: true, updatedAt: false } });
notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });
const communityPostSchema = new mongoose_1.Schema({
    authorId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true, index: true },
    authorRole: { type: String, enum: ["candidate", "hr"], required: true },
    companyId: { type: mongoose_1.Types.ObjectId, ref: "Company" },
    companyName: { type: String, default: "" },
    postType: { type: String, enum: ["interview_feedback", "company_update"], required: true },
    role: { type: String, default: "" },
    outcome: { type: String, default: "" },
    difficulty: { type: String, default: "" },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, required: true, trim: true, maxlength: 5000 },
    status: { type: String, enum: ["Draft", "Published"], default: "Published", index: true }
}, { timestamps: true });
communityPostSchema.index({ status: 1, createdAt: -1 });
communityPostSchema.index({ companyId: 1, status: 1, createdAt: -1 });
const passwordResetTokenSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Types.ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true, unique: true, select: false },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    usedAt: { type: Date, default: null }
}, { timestamps: { createdAt: true, updatedAt: false } });
exports.User = (0, mongoose_1.model)("User", userSchema);
exports.Company = (0, mongoose_1.model)("Company", companySchema);
exports.Job = (0, mongoose_1.model)("Job", jobSchema);
exports.Application = (0, mongoose_1.model)("Application", applicationSchema);
exports.CompanyFollow = (0, mongoose_1.model)("CompanyFollow", companyFollowSchema);
exports.SavedJob = (0, mongoose_1.model)("SavedJob", savedJobSchema);
exports.Notification = (0, mongoose_1.model)("Notification", notificationSchema);
exports.CommunityPost = (0, mongoose_1.model)("CommunityPost", communityPostSchema);
exports.PasswordResetToken = (0, mongoose_1.model)("PasswordResetToken", passwordResetTokenSchema);
