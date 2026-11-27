"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const models_1 = require("../models");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const http_1 = require("../utils/http");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth, (0, auth_1.requireRole)("candidate"));

router.get("/posts", (0, http_1.asyncHandler)(async (_req, res) => {
    const posts = await models_1.CommunityPost.find({ status: "Published" })
        .sort({ createdAt: -1 })
        .populate("authorId", "fullName")
        .lean();
    res.json({
        posts: posts.map((post) => ({
            ...post,
            authorName: post.authorId?.fullName || "Candidate",
            authorId: post.authorId?._id
        }))
    });
}));

router.post("/posts", (0, validate_1.validateBody)(zod_1.z.object({
    companyId: zod_1.z.string().min(1),
    role: zod_1.z.string().trim().min(3).max(160),
    outcome: zod_1.z.string().trim().min(1).max(40),
    difficulty: zod_1.z.string().trim().min(1).max(40),
    title: zod_1.z.string().trim().min(5).max(200),
    body: zod_1.z.string().trim().min(40).max(5000)
})), (0, http_1.asyncHandler)(async (req, res) => {
    const [company, author] = await Promise.all([
        models_1.Company.findById(req.body.companyId).select("companyName"),
        models_1.User.findById(req.auth.userId).select("fullName")
    ]);
    if (!company)
        throw new http_1.HttpError(404, "Company not found");
    if (!author)
        throw new http_1.HttpError(404, "Candidate not found");
    const post = await models_1.CommunityPost.create({
        authorId: author._id,
        authorRole: "candidate",
        companyId: company._id,
        companyName: company.companyName,
        postType: "interview_feedback",
        role: req.body.role,
        outcome: req.body.outcome,
        difficulty: req.body.difficulty,
        title: req.body.title,
        body: req.body.body,
        status: "Published"
    });
    res.status(201).json({
        post: {
            ...post.toObject(),
            authorName: author.fullName
        }
    });
}));

exports.default = router;
