"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const path_1 = require("node:path");
const models_1 = require("../models");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const http_1 = require("../utils/http");
const router = (0, express_1.Router)();
const profileSchema = zod_1.z.object({
    fullName: zod_1.z.string().trim().min(2).max(120).optional(),
    headline: zod_1.z.string().trim().max(160).optional(),
    phone: zod_1.z.string().trim().max(40).optional(),
    location: zod_1.z.string().trim().max(160).optional(),
    about: zod_1.z.string().trim().max(3000).optional(),
    degree: zod_1.z.string().trim().max(120).optional(),
    college: zod_1.z.string().trim().max(160).optional(),
    year: zod_1.z.string().trim().max(20).optional(),
    cgpa: zod_1.z.string().trim().max(40).optional(),
    skills: zod_1.z.array(zod_1.z.string().trim().min(1).max(60)).max(50).optional(),
    education: zod_1.z.array(zod_1.z.object({
        institution: zod_1.z.string().trim().max(160).optional(),
        degree: zod_1.z.string().trim().max(120).optional(),
        field: zod_1.z.string().trim().max(120).optional(),
        startYear: zod_1.z.number().int().optional(),
        endYear: zod_1.z.number().int().optional()
    })).max(20).optional(),
    projects: zod_1.z.array(zod_1.z.object({
        name: zod_1.z.string().trim().max(160),
        description: zod_1.z.string().trim().max(1000).optional(),
        url: zod_1.z.string().url().optional().or(zod_1.z.literal(""))
    })).max(30).optional(),
    github: zod_1.z.string().url().or(zod_1.z.literal("")).optional(),
    linkedin: zod_1.z.string().url().or(zod_1.z.literal("")).optional(),
    portfolio: zod_1.z.string().url().or(zod_1.z.literal("")).optional(),
    photo: zod_1.z.string().max(2800000)
        .regex(/^data:image\/(jpeg|png|webp);base64,/)
        .or(zod_1.z.literal(""))
        .optional(),
    resumeSummary: zod_1.z.string().trim().max(3000).optional()
});
const candidateProfileFields = [
    "headline", "phone", "location", "about", "degree", "college", "year",
    "cgpa", "skills", "education", "projects", "github", "linkedin",
    "portfolio", "photo", "resumeSummary"
];
router.get("/me/profile", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
    const user = await models_1.User.findById(req.auth.userId).select("-passwordHash");
    if (!user)
        throw new http_1.HttpError(404, "Candidate not found");
    res.json({ profile: user });
}));
router.patch("/me/profile", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, validate_1.validateBody)(profileSchema), (0, http_1.asyncHandler)(async (req, res) => {
    const updates = {};
    if (req.body.fullName !== undefined)
        updates.fullName = req.body.fullName;
    for (const key of candidateProfileFields) {
        if (req.body[key] !== undefined)
            updates[`candidateProfile.${key}`] = req.body[key];
    }
    const user = await models_1.User.findByIdAndUpdate(req.auth.userId, { $set: updates }, { new: true, runValidators: true }).select("-passwordHash");
    if (!user)
        throw new http_1.HttpError(404, "Candidate not found");
    res.json({ profile: user });
}));
router.get("/:candidateId/profile", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
    if (req.auth.userId !== req.params.candidateId) {
        throw new http_1.HttpError(403, "You cannot access another candidate's profile");
    }
    const profile = await models_1.User.findOne({ _id: req.params.candidateId, role: "candidate" }).select("-passwordHash");
    if (!profile)
        throw new http_1.HttpError(404, "Candidate not found");
    res.json({ profile });
}));
router.patch("/:candidateId/profile", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, validate_1.validateBody)(profileSchema), (0, http_1.asyncHandler)(async (req, res) => {
    if (req.auth.userId !== req.params.candidateId) {
        throw new http_1.HttpError(403, "You cannot update another candidate's profile");
    }
    const updates = {};
    if (req.body.fullName !== undefined)
        updates.fullName = req.body.fullName;
    for (const key of candidateProfileFields) {
        if (req.body[key] !== undefined)
            updates[`candidateProfile.${key}`] = req.body[key];
    }
    const profile = await models_1.User.findByIdAndUpdate(req.auth.userId, { $set: updates }, { new: true, runValidators: true }).select("-passwordHash");
    if (!profile)
        throw new http_1.HttpError(404, "Candidate not found");
    res.json({ profile });
}));
router.put("/me/resume", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, express_1.raw)({ type: "*/*", limit: "5mb" }), (0, http_1.asyncHandler)(async (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0)
        throw new http_1.HttpError(400, "Choose a resume file to upload");
    const rawName = req.get("x-resume-filename") || "";
    let decodedName;
    try {
        decodedName = decodeURIComponent(rawName);
    }
    catch {
        throw new http_1.HttpError(400, "Resume filename is invalid");
    }
    const fileName = (0, path_1.basename)(decodedName).replace(/[\r\n"]/g, "_");
    const extension = (0, path_1.extname)(fileName).toLowerCase();
    const contentTypes = {
        ".pdf": "application/pdf",
        ".doc": "application/msword",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    };
    const contentType = contentTypes[extension];
    if (!contentType)
        throw new http_1.HttpError(400, "Resume must be a PDF, DOC, or DOCX file");
    const validSignature = extension === ".pdf"
        ? req.body.subarray(0, 5).toString("ascii") === "%PDF-"
        : extension === ".docx"
            ? req.body.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))
            : req.body.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
    if (!validSignature)
        throw new http_1.HttpError(400, "The selected file is not a valid resume document");
    const headerType = (req.get("content-type") || "").split(";")[0].toLowerCase();
    if (headerType && headerType !== contentType && headerType !== "application/octet-stream")
        throw new http_1.HttpError(400, "Resume file type does not match its extension");
    const user = await models_1.User.findByIdAndUpdate(req.auth.userId, {
        $set: {
            "candidateProfile.resumeFileName": fileName,
            "candidateProfile.resumeContentType": contentType,
            "candidateProfile.resumeData": req.body
        }
    }, { new: true }).select("-passwordHash");
    if (!user)
        throw new http_1.HttpError(404, "Candidate not found");
    res.json({
        resume: {
            fileName: user.candidateProfile.resumeFileName,
            contentType: user.candidateProfile.resumeContentType
        }
    });
}));
router.delete("/me/resume", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
    const user = await models_1.User.findByIdAndUpdate(req.auth.userId, {
        $unset: { "candidateProfile.resumeData": 1 },
        $set: {
            "candidateProfile.resumeFileName": "",
            "candidateProfile.resumeContentType": ""
        }
    }, { new: true });
    if (!user)
        throw new http_1.HttpError(404, "Candidate not found");
    res.status(204).end();
}));
router.get("/me/dashboard", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
    const [totalApplications, shortlistedApplications, savedJobs, upcomingInterviews, recentApplications, follows, candidate, applications] = await Promise.all([
        models_1.Application.countDocuments({ candidateId: req.auth.userId }),
        models_1.Application.countDocuments({ candidateId: req.auth.userId, status: "Shortlisted" }),
        models_1.SavedJob.countDocuments({ candidateId: req.auth.userId }),
        models_1.Application.countDocuments({ candidateId: req.auth.userId, status: "Interview", interviewAt: { $gte: new Date() } }),
        models_1.Application.find({ candidateId: req.auth.userId }).sort({ createdAt: -1 }).limit(5).populate("jobId", "title").populate("companyId", "companyName"),
        models_1.CompanyFollow.find({ candidateId: req.auth.userId }).select("companyId"),
        models_1.User.findById(req.auth.userId).select("candidateProfile.skills"),
        models_1.Application.find({ candidateId: req.auth.userId }).select("jobId")
    ]);
    const jobs = follows.length
        ? await models_1.Job.find({ companyId: { $in: follows.map((follow) => follow.companyId) }, status: "Published", deadline: { $gte: new Date() } })
            .sort({ createdAt: -1 }).limit(5).populate("companyId", "companyName logo")
        : [];
    const recentJobs = jobs;
    const appliedJobIds = applications.map((application) => application.jobId);
    const skills = candidate?.candidateProfile?.skills ?? [];
    const recommendedJobs = skills.length
        ? await models_1.Job.find({
            status: "Published",
            deadline: { $gte: new Date() },
            skills: { $in: skills },
            _id: { $nin: appliedJobIds }
        }).sort({ createdAt: -1 }).limit(5).populate("companyId", "companyName companySlug logo")
        : [];
    const recentNotifications = await models_1.Notification.find({ userId: req.auth.userId }).sort({ createdAt: -1 }).limit(5);
    res.json({
        stats: { totalApplications, shortlistedApplications, savedJobs, upcomingInterviews },
        recentApplications,
        recentJobs,
        recommendedJobs,
        notifications: recentNotifications
    });
}));
router.get("/me/saved", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
    const saved = await models_1.SavedJob.find({ candidateId: req.auth.userId }).sort({ createdAt: -1 }).populate({
        path: "jobId",
        match: { status: "Published" },
        populate: { path: "companyId", select: "companyName companySlug logo" }
    });
    res.json({ jobs: saved.filter((entry) => entry.jobId) });
}));
router.get("/:candidateId", auth_1.requireAuth, (0, http_1.asyncHandler)(async (req, res) => {
    if (req.auth.role !== "candidate" || req.auth.userId !== req.params.candidateId) {
        throw new http_1.HttpError(403, "You cannot access another candidate's profile");
    }
    const profile = await models_1.User.findOne({ _id: req.params.candidateId, role: "candidate" }).select("-passwordHash");
    if (!profile)
        throw new http_1.HttpError(404, "Candidate not found");
    res.json({ profile });
}));
exports.default = router;
