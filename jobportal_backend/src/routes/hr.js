"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const node_crypto_1 = require("node:crypto");
const mongoose_1 = require("mongoose");
const zod_1 = require("zod");
const models_1 = require("../models");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const http_1 = require("../utils/http");
const slug_1 = require("../utils/slug");
const companyProfileSchema = zod_1.z.object({
    companyName: zod_1.z.string().trim().min(2).max(160).optional(),
    industry: zod_1.z.string().trim().min(2).max(120).optional(),
    headquarters: zod_1.z.string().trim().min(2).max(160).optional(),
    companySize: zod_1.z.string().trim().min(1).max(80).optional(),
    description: zod_1.z.string().trim().max(5000).optional(),
    logo: zod_1.z.string().url().or(zod_1.z.literal("")).optional(),
    website: zod_1.z.string().url().or(zod_1.z.literal("")).optional(),
    perks: zod_1.z.array(zod_1.z.string().trim().min(1).max(300)).max(50).optional(),
    hrContactName: zod_1.z.string().trim().max(120).optional(),
    hrContactRole: zod_1.z.string().trim().max(120).optional(),
    hrContactEmail: zod_1.z.string().email().or(zod_1.z.literal("")).optional(),
    hrContactPhone: zod_1.z.string().trim().max(40).optional()
});
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth, (0, auth_1.requireRole)("hr"));
router.get("/dashboard", (0, http_1.asyncHandler)(async (req, res) => {
    const companyId = req.auth.companyId;
    if (!companyId)
        throw new http_1.HttpError(403, "HR account is not associated with a company");
    const [totalActiveJobs, totalApplicants, shortlistedCandidates, upcomingInterviews, recentApplications, jobPerformance] = await Promise.all([
        models_1.Job.countDocuments({ companyId, status: "Published", deadline: { $gte: new Date() } }),
        models_1.Application.countDocuments({ companyId }),
        models_1.Application.countDocuments({ companyId, status: "Shortlisted" }),
        models_1.Application.countDocuments({ companyId, status: "Interview", interviewAt: { $gte: new Date() } }),
        models_1.Application.find({ companyId }).sort({ createdAt: -1 }).limit(8)
            .populate("jobId", "title")
            .select("candidateName candidateEmail status createdAt jobId"),
        models_1.Application.aggregate([
            { $match: { companyId: new mongoose_1.Types.ObjectId(companyId) } },
            { $group: { _id: "$jobId", applicants: { $sum: 1 } } },
            { $sort: { applicants: -1 } },
            { $limit: 10 },
            { $lookup: { from: "jobs", localField: "_id", foreignField: "_id", as: "job" } },
            { $unwind: "$job" },
            { $project: { jobId: "$_id", title: "$job.title", applicants: 1 } }
        ])
    ]);
    res.json({
        stats: { totalActiveJobs, totalApplicants, shortlistedCandidates, upcomingInterviews },
        recentApplications,
        jobPerformance
    });
}));
router.get("/jobs", (0, http_1.asyncHandler)(async (req, res) => {
    const jobs = await models_1.Job.find({ companyId: req.auth.companyId }).sort({ createdAt: -1 }).lean();
    const counts = await models_1.Application.aggregate([
        { $match: { companyId: new mongoose_1.Types.ObjectId(req.auth.companyId) } },
        { $group: { _id: "$jobId", count: { $sum: 1 } } }
    ]);
    const countByJob = new Map(counts.map((entry) => [entry._id.toString(), entry.count]));
    res.json({ jobs: jobs.map((job) => ({ ...job, applicantCount: countByJob.get(job._id.toString()) ?? 0 })) });
}));
router.get("/applicants", (0, http_1.asyncHandler)(async (req, res) => {
    const filter = { companyId: req.auth.companyId };
    if (typeof req.query.jobId === "string")
        filter.jobId = req.query.jobId;
    if (typeof req.query.status === "string")
        filter.status = req.query.status;
    const applications = await models_1.Application.find(filter).sort({ createdAt: -1 })
        .populate("jobId", "title")
        .populate("candidateId", "fullName email slug");
    res.json({ applications });
}));
router.get("/applicants/:applicationId/profile", (0, http_1.asyncHandler)(async (req, res) => {
    const application = await models_1.Application.findOne({
        _id: req.params.applicationId,
        companyId: req.auth.companyId
    });
    if (!application)
        throw new http_1.HttpError(404, "Application not found");
    const candidate = await models_1.User.findOne({
        _id: application.candidateId,
        role: "candidate"
    }).select("-passwordHash -candidateProfile.photo");
    if (!candidate)
        throw new http_1.HttpError(404, "Candidate not found");
    res.json({ profile: candidate });
}));
router.get("/applicants/:applicationId/resume", (0, http_1.asyncHandler)(async (req, res) => {
    const application = await models_1.Application.findOne({
        _id: req.params.applicationId,
        companyId: req.auth.companyId
    });
    if (!application)
        throw new http_1.HttpError(404, "Application not found");
    const candidate = await models_1.User.findById(application.candidateId)
        .select("+candidateProfile.resumeData");
    const resume = candidate?.candidateProfile;
    if (!resume?.resumeData || !resume.resumeFileName)
        throw new http_1.HttpError(404, "Candidate has not uploaded a resume");
    const safeFileName = resume.resumeFileName.replace(/["\\\r\n]/g, "_");
    res.set("Content-Type", resume.resumeContentType || "application/octet-stream");
    res.set("Content-Disposition", `attachment; filename="${safeFileName}"`);
    res.send(resume.resumeData);
}));
router.get("/followers", (0, http_1.asyncHandler)(async (req, res) => {
    const follows = await models_1.CompanyFollow.find({ companyId: req.auth.companyId })
        .sort({ createdAt: -1 })
        .populate("candidateId", "fullName email slug candidateProfile.headline candidateProfile.skills");
    res.json({
        followers: follows
            .filter((follow) => follow.candidateId)
            .map((follow) => ({
                id: follow.candidateId._id.toString(),
                followedAt: follow.createdAt,
                candidate: follow.candidateId
            }))
    });
}));
router.get("/posts", (0, http_1.asyncHandler)(async (req, res) => {
    const posts = await models_1.CommunityPost.find({
        authorRole: "hr",
        companyId: req.auth.companyId
    }).sort({ createdAt: -1 }).lean();
    res.json({ posts });
}));
router.post("/posts", (0, validate_1.validateBody)(zod_1.z.object({
    title: zod_1.z.string().trim().min(5).max(200),
    body: zod_1.z.string().trim().min(20).max(5000),
    status: zod_1.z.enum(["Draft", "Published"]).optional().default("Published")
})), (0, http_1.asyncHandler)(async (req, res) => {
    const [company, author] = await Promise.all([
        models_1.Company.findById(req.auth.companyId).select("companyName"),
        models_1.User.findById(req.auth.userId).select("fullName")
    ]);
    if (!company || !author)
        throw new http_1.HttpError(404, "HR account or company not found");
    const post = await models_1.CommunityPost.create({
        authorId: req.auth.userId,
        authorRole: "hr",
        companyId: req.auth.companyId,
        companyName: company.companyName,
        postType: "company_update",
        title: req.body.title,
        body: req.body.body,
        status: req.body.status
    });
    res.status(201).json({ post: { ...post.toObject(), authorName: author.fullName } });
}));
router.patch("/posts/:postId", (0, validate_1.validateBody)(zod_1.z.object({
    status: zod_1.z.enum(["Draft", "Published"])
})), (0, http_1.asyncHandler)(async (req, res) => {
    const post = await models_1.CommunityPost.findOneAndUpdate({
        _id: req.params.postId,
        authorRole: "hr",
        companyId: req.auth.companyId
    }, { $set: { status: req.body.status } }, { new: true, runValidators: true });
    if (!post)
        throw new http_1.HttpError(404, "Post not found");
    res.json({ post });
}));
router.get("/company", (0, http_1.asyncHandler)(async (req, res) => {
    const [company, hrMembers] = await Promise.all([
        models_1.Company.findById(req.auth.companyId),
        models_1.User.countDocuments({ companyId: req.auth.companyId, role: "hr", isActive: true })
    ]);
    if (!company)
        throw new http_1.HttpError(404, "Company not found");
    res.json({ company, hrMembers });
}));
router.patch("/company", (0, validate_1.validateBody)(companyProfileSchema), (0, http_1.asyncHandler)(async (req, res) => {
    const updates = { ...req.body };
    if (typeof updates.companyName === "string") {
        const rootSlug = (0, slug_1.slugify)(updates.companyName);
        let companySlug = rootSlug;
        let suffix = 1;
        while (await models_1.Company.exists({ companySlug, _id: { $ne: req.auth.companyId } })) {
            suffix += 1;
            companySlug = `${rootSlug}-${suffix}`;
        }
        Object.assign(updates, { companySlug });
    }
    const company = await models_1.Company.findByIdAndUpdate(req.auth.companyId, updates, { new: true, runValidators: true });
    if (!company)
        throw new http_1.HttpError(404, "Company not found");
    res.json({ company });
}));
router.post("/company/join-code", (0, http_1.asyncHandler)(async (req, res) => {
    const joinCode = (0, node_crypto_1.randomBytes)(32).toString("hex");
    const company = await models_1.Company.findByIdAndUpdate(req.auth.companyId, { $set: { hrJoinCodeHash: (0, node_crypto_1.createHash)("sha256").update(joinCode).digest("hex") } }, { new: true });
    if (!company)
        throw new http_1.HttpError(404, "Company not found");
    res.json({ companyId: company.id, companyJoinCode: joinCode });
}));
exports.default = router;
