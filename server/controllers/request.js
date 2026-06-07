const Request = require('../models/Request');
const asyncHandler = require("express-async-handler");

// GET /requests: list of requests for the logged in user
exports.getRequests = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const requests = await Request.find({ userId: userId });
    res.status(200).json(requests);
});

// POST /requests/create: Create a new request
exports.createRequest = asyncHandler(async (req, res) => {
    const { userId, sitterId, start, end, status } = req.body;

    const request = await Request.create({
        userId,
        sitterId,
        start,
        end,
        status,
    });

    if (request) {
        res.status(201).json(request);
    } else {
        res.status(500).end();
    }
});

// POST /requests/update/:id : Update a request's status (accept/decline/complete)
exports.updateRequestStatus = asyncHandler(async (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    if (!id) {
        res.status(404);
        throw new Error("Request id is required");
    }

    const request = await Request.findByIdAndUpdate(
        id,
        { $set: { status: status } },
        { new: true, runValidators: true }
    );

    if (!request) {
        res.status(404);
        throw new Error("Request not found");
    }

    res.status(200).json(request);
});
