"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const models_1 = require("../models");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const http_1 = require("../utils/http");
const notifications_1 = require("../services/notifications");
const realtime_1 = require("../services/realtime");
const router = (0, express_1.Router)();
const jobFields = {
    title: zod_1.z.string().trim().min(2).max(160),
    description: zod_1.z.string().trim().min(20).max(20_000),
    location: zod_1.z.string().trim().min(2).max(160),
    workMode: zod_1.z.enum(["On-site", "Hybrid", "Remote"]),
    salaryMin: zod_1.z.number().nonnegative(),
    salaryMax: zod_1.z.number().nonnegative(),
    skills: zod_1.z.array(zod_1.z.string().trim().min(1).max(60)).max(50),
    responsibilities: zod_1.z.array(zod_1.z.string().trim().min(1).max(500)).max(50).default([]),
    perks: zod_1.z.array(zod_1.z.string().trim().min(1).max(300)).max(50).default([]),
    experienceLevel: zod_1.z.string().trim().min(1).max(100),
    jobType: zod_1.z.string().trim().min(1).max(100),
    employmentType: zod_1.z.string().trim().min(1).max(100),
    deadline: zod_1.z.coerce.date()
};
const jobInput = zod_1.z.object(jobFields);
const jobCreateInput = jobInput.refine((job) => job.salaryMax >= job.salaryMin, {
    path: ["salaryMax"],
    message: "Maximum salary must be greater than or equal to minimum salary"
});
const jobPublishInput = jobInput.extend({ status: zod_1.z.enum(["Draft", "Published"]).optional() })
    .refine((job) => job.salaryMax >= job.salaryMin, {
    path: ["salaryMax"],
    message: "Maximum salary must be greater than or equal to minimum salary"
});
router.get("/", (0, http_1.asyncHandler)(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const filter = {
        status: "Published",
        deadline: { $gte: new Date() }
    };
    if (typeof req.query.location === "string" && req.query.location.trim()) {
        filter.location = { $regex: req.query.location.trim(), $options: "i" };
    }
    if (typeof req.query.workMode === "string")
        filter.workMode = req.query.workMode;
    if (typeof req.query.experienceLevel === "string")
        filter.experienceLevel = req.query.experienceLevel;
    if (typeof req.query.jobType === "string")
        filter.jobType = req.query.jobType;
    if (typeof req.query.salaryMin === "string" && Number.isFinite(Number(req.query.salaryMin))) {
        filter.salaryMax = { $gte: Number(req.query.salaryMin) };
    }
    if (typeof req.query.salaryMax === "string" && Number.isFinite(Number(req.query.salaryMax))) {
        filter.salaryMin = { $lte: Number(req.query.salaryMax) };
    }
    if (typeof req.query.companyId === "string")
        filter.companyId = req.query.companyId;
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const matchingCompanies = search
        ? await models_1.Company.find({ companyName: { $regex: search, $options: "i" } }).distinct("_id")
        : [];
    const searchFilter = search
        ? {
            $or: [
                { title: { $regex: search, $options: "i" } },
                { skills: { $regex: search, $options: "i" } },
                { companyId: { $in: matchingCompanies } }
            ]
        }
        : {};
    const sortOptions = {
        newest: { createdAt: -1 },
        oldest: { createdAt: 1 },
        salary_asc: { salaryMin: 1 },
        salary_desc: { salaryMax: -1 }
    };
    const sort = sortOptions[String(req.query.sort)] ?? sortOptions.newest;
    const [jobs, total] = await Promise.all([
        models_1.Job.find({ ...filter, ...searchFilter }).sort(sort).skip((page - 1) * limit).limit(limit)
            .populate("companyId", "companyName companySlug logo industry headquarters"),
        models_1.Job.countDocuments({ ...filter, ...searchFilter })
    ]);
    res.json({ jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));
router.get("/:jobId", (0, http_1.asyncHandler)(async (req, res) => {
    const job = await models_1.Job.findOne({ _id: req.params.jobId, status: "Published" })
        .populate("companyId", "companyName companySlug logo industry headquarters description website");
    if (!job)
        throw new http_1.HttpError(404, "Job not found");
    res.json({ job });
}));
router.post("/", auth_1.requireAuth, (0, auth_1.requireRole)("hr"), (0, validate_1.validateBody)(jobPublishInput), (0, http_1.asyncHandler)(async (req, res) => {
    if (!req.auth.companyId)
        throw new http_1.HttpError(403, "HR account is not associated with a company");
    if (req.body.status === "Published" && req.body.deadline <= new Date()) {
        throw new http_1.HttpError(400, "A published job must have a future application deadline");
    }
    const job = await models_1.Job.create({
        ...req.body,
        companyId: req.auth.companyId,
        postedBy: req.auth.userId,
        status: req.body.status ?? "Draft"
    });
    if (job.status === "Published")
        await notifyFollowers(job.id, req.auth.companyId);
    (0, realtime_1.emitToCompany)(req.auth.companyId, "job:created", { jobId: job.id });
    res.status(201).json({ job });
}));
router.patch("/:jobId", auth_1.requireAuth, (0, auth_1.requireRole)("hr"), (0, validate_1.validateBody)(jobInput.partial()), (0, http_1.asyncHandler)(async (req, res) => {
    const job = await models_1.Job.findOne({ _id: req.params.jobId, companyId: req.auth.companyId });
    if (!job)
        throw new http_1.HttpError(404, "Job not found");
    const wasPublished = job.status === "Published";
    Object.assign(job, req.body);
    if (job.salaryMax < job.salaryMin)
        throw new http_1.HttpError(400, "Maximum salary must be greater than or equal to minimum salary");
    if (job.status === "Published" && job.deadline <= new Date()) {
        throw new http_1.HttpError(400, "A published job must have a future application deadline");
    }
    await job.save();
    if (!wasPublished && job.status === "Published")
        await notifyFollowers(job.id, req.auth.companyId);
    (0, realtime_1.emitToCompany)(req.auth.companyId, "job:updated", { jobId: job.id });
    res.json({ job });
}));
router.patch("/:jobId/status", auth_1.requireAuth, (0, auth_1.requireRole)("hr"), (0, validate_1.validateBody)(zod_1.z.object({
    status: zod_1.z.enum(["Draft", "Published", "Closed"])
})), (0, http_1.asyncHandler)(async (req, res) => {
    const job = await models_1.Job.findOne({ _id: req.params.jobId, companyId: req.auth.companyId });
    if (!job)
        throw new http_1.HttpError(404, "Job not found");
    const wasPublished = job.status === "Published";
    if (req.body.status === "Published" && job.deadline <= new Date()) {
        throw new http_1.HttpError(400, "A published job must have a future application deadline");
    }
    job.status = req.body.status;
    await job.save();
    if (!wasPublished && job.status === "Published")
        await notifyFollowers(job.id, req.auth.companyId);
    (0, realtime_1.emitToCompany)(req.auth.companyId, "job:updated", { jobId: job.id });
    res.json({ job });
}));
router.delete("/:jobId", auth_1.requireAuth, (0, auth_1.requireRole)("hr"), (0, http_1.asyncHandler)(async (req, res) => {
    if (await models_1.Application.exists({ jobId: req.params.jobId })) {
        throw new http_1.HttpError(409, "Jobs with applications cannot be deleted; close the job instead");
    }
    const job = await models_1.Job.findOneAndDelete({ _id: req.params.jobId, companyId: req.auth.companyId });
    if (!job)
        throw new http_1.HttpError(404, "Job not found");
    await models_1.SavedJob.deleteMany({ jobId: job._id });
    (0, realtime_1.emitToCompany)(req.auth.companyId, "job:deleted", { jobId: job.id });
    res.status(204).end();
}));
router.post("/:jobId/apply", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, validate_1.validateBody)(zod_1.z.object({
    note: zod_1.z.string().trim().max(2000).optional().default("")
})), (0, http_1.asyncHandler)(async (req, res) => {
    const [job, candidate] = await Promise.all([
        models_1.Job.findOne({ _id: req.params.jobId, status: "Published", deadline: { $gte: new Date() } }),
        models_1.User.findById(req.auth.userId)
    ]);
    if (!job)
        throw new http_1.HttpError(404, "This job is no longer accepting applications");
    if (!candidate)
        throw new http_1.HttpError(404, "Candidate not found");
    const application = await models_1.Application.create({
        candidateId: candidate._id,
        candidateName: candidate.fullName,
        candidateEmail: candidate.email,
        skills: candidate.candidateProfile?.skills ?? [],
        jobId: job._id,
        companyId: job.companyId,
        note: req.body.note,
        status: "Applied",
        statusHistory: [{ status: "Applied", changedBy: candidate._id }]
    });
    (0, realtime_1.emitToCompany)(job.companyId.toString(), "application:created", { applicationId: application.id, jobId: job.id });
    res.status(201).json({ application });
}));
router.post("/:jobId/save", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
    const job = await models_1.Job.findOne({ _id: req.params.jobId, status: "Published" });
    if (!job)
        throw new http_1.HttpError(404, "Job not found");
    const saved = await models_1.SavedJob.findOneAndUpdate({ candidateId: req.auth.userId, jobId: job._id }, { $setOnInsert: { candidateId: req.auth.userId, jobId: job._id } }, { upsert: true, new: true });
    res.status(201).json({ savedJob: saved });
}));
router.delete("/:jobId/save", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
    await models_1.SavedJob.deleteOne({ candidateId: req.auth.userId, jobId: req.params.jobId });
    res.status(204).end();
}));
async function notifyFollowers(jobId, companyId) {
    const [job, company, followers] = await Promise.all([
        models_1.Job.findById(jobId).select("title"),
        models_1.Company.findById(companyId).select("companyName"),
        models_1.CompanyFollow.find({ companyId }).populate("candidateId", "slug")
    ]);
    if (!job || !company)
        return;
    await Promise.all(followers.map(async (follow) => {
        const candidate = follow.candidateId;
        if (!candidate)
            return;
        await (0, notifications_1.createNotification)({
            userId: candidate.id,
            text: `${company.companyName} just posted a new fresher role: ${job.title}`,
            link: `/candidate/${candidate.slug}/jobs/${jobId}`,
            type: "job_alert"
        });
    }));
}
exports.default = router;
