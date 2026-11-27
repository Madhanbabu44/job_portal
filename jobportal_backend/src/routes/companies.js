"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const models_1 = require("../models");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const http_1 = require("../utils/http");
const router = (0, express_1.Router)();
const companyUpdates = zod_1.z.object({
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
router.get("/", (0, http_1.asyncHandler)(async (_req, res) => {
    const companies = await models_1.Company.find().sort({ companyName: 1 }).lean();
    const ids = companies.map((company) => company._id);
    const counts = await models_1.Job.aggregate([
        { $match: { companyId: { $in: ids }, status: "Published", deadline: { $gte: new Date() } } },
        { $group: { _id: "$companyId", count: { $sum: 1 } } }
    ]);
    const countByCompany = new Map(counts.map((entry) => [entry._id.toString(), entry.count]));
    res.json({ companies: companies.map((company) => ({
            ...company,
            availableJobs: countByCompany.get(company._id.toString()) ?? 0
        })) });
}));
router.get("/following", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
        const follows = await models_1.CompanyFollow.find({ candidateId: req.auth.userId }).select("companyId");
        res.json({ companyIds: follows.map((follow) => follow.companyId.toString()) });
}));
router.get("/:companyId", (0, http_1.asyncHandler)(async (req, res) => {
    const company = await models_1.Company.findById(req.params.companyId);
    if (!company)
        throw new http_1.HttpError(404, "Company not found");
    const jobs = await models_1.Job.find({ companyId: company._id, status: "Published", deadline: { $gte: new Date() } }).sort({ createdAt: -1 });
    res.json({ company, jobs });
}));
router.post("/:companyId/follow", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
    if (!await models_1.Company.exists({ _id: req.params.companyId }))
        throw new http_1.HttpError(404, "Company not found");
    const follow = await models_1.CompanyFollow.findOneAndUpdate({ candidateId: req.auth.userId, companyId: req.params.companyId }, { $setOnInsert: { candidateId: req.auth.userId, companyId: req.params.companyId } }, { upsert: true, new: true });
    res.status(201).json({ follow });
}));
router.delete("/:companyId/follow", auth_1.requireAuth, (0, auth_1.requireRole)("candidate"), (0, http_1.asyncHandler)(async (req, res) => {
    await models_1.CompanyFollow.deleteOne({ candidateId: req.auth.userId, companyId: req.params.companyId });
    res.status(204).end();
}));
router.patch("/me", auth_1.requireAuth, (0, auth_1.requireRole)("hr"), (0, validate_1.validateBody)(companyUpdates), (0, http_1.asyncHandler)(async (req, res) => {
    if (!req.auth.companyId)
        throw new http_1.HttpError(403, "HR account is not associated with a company");
    const company = await models_1.Company.findByIdAndUpdate(req.auth.companyId, req.body, { new: true, runValidators: true });
    if (!company)
        throw new http_1.HttpError(404, "Company not found");
    res.json({ company });
}));
router.get("/me/profile", auth_1.requireAuth, (0, auth_1.requireRole)("hr"), (0, http_1.asyncHandler)(async (req, res) => {
    const [company, members] = await Promise.all([
        models_1.Company.findById(req.auth.companyId),
        models_1.User.countDocuments({ companyId: req.auth.companyId, role: "hr", isActive: true })
    ]);
    if (!company)
        throw new http_1.HttpError(404, "Company not found");
    res.json({ company, hrMembers: members });
}));
exports.default = router;
