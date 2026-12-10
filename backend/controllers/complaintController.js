const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { ROLES, COMPLAINT_STATUSES } = require('../config/constants');
const { deleteUploadedFile } = require('../middleware/upload');
const { getCitizenStats, getOfficialStats, getAdminDashboardStats } = require('../services/statsService');

/**
 * Build reusable filter object from query params.
 */
function buildComplaintFilters(query = {}) {
  const filter = {};
  if (query.category && query.category !== 'All') {
    filter.category = query.category.trim();
  }
  if (query.area && query.area !== 'All') {
    filter.area = query.area.trim();
  }
  if (query.status && query.status !== 'All') {
    filter.status = query.status.trim();
  }
  if (query.search && query.search.trim()) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { location: regex },
      { area: regex },
      { category: regex },
    ];
  }
  return filter;
}

/**
 * POST /api/complaints
 * Citizen creates a new civic complaint (with optional image upload).
 */
async function createComplaint(req, res, next) {
  try {
    const { title, description, category, location, area } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      location: location.trim(),
      area: area.trim(),
      image: imagePath,
      status: 'Pending',
      citizenId: req.user._id,
      statusHistory: [
        {
          status: 'Pending',
          changedBy: req.user._id,
          comment: 'Complaint submitted by citizen.',
          changedAt: new Date(),
        },
      ],
    });

    const populated = await Complaint.findById(complaint._id)
      .populate('citizenId', 'name email phone area')
      .populate('assignedOfficialId', 'name email phone department');

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint: populated,
    });
  } catch (error) {
    if (req.file) {
      deleteUploadedFile(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
}

/**
 * GET /api/complaints
 * Role-scoped listing with filters:
 * - Citizen: own complaints
 * - Official: assigned complaints
 * - Admin: all complaints
 */
async function getComplaints(req, res, next) {
  try {
    const filter = buildComplaintFilters(req.query);

    if (req.user.role === ROLES.CITIZEN) {
      filter.citizenId = req.user._id;
    } else if (req.user.role === ROLES.OFFICIAL) {
      filter.assignedOfficialId = req.user._id;
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('citizenId', 'name email phone area')
        .populate('assignedOfficialId', 'name email phone department'),
      Complaint.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: complaints.length,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      complaints,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/complaints/stats
 * Role-appropriate real MongoDB statistics for Citizen, Official, or Admin.
 */
async function getRoleDashboardStats(req, res, next) {
  try {
    let stats;
    if (req.user.role === ROLES.CITIZEN) {
      stats = await getCitizenStats(req.user._id);
    } else if (req.user.role === ROLES.OFFICIAL) {
      stats = await getOfficialStats(req.user._id);
    } else {
      stats = await getAdminDashboardStats();
    }

    return res.status(200).json({
      success: true,
      role: req.user.role,
      stats,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/complaints/:id
 * View single complaint details (restricted by role ownership/assignment).
 */
async function getComplaintById(req, res, next) {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('citizenId', 'name email phone area')
      .populate('assignedOfficialId', 'name email phone department')
      .populate('statusHistory.changedBy', 'name role');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (
      req.user.role === ROLES.CITIZEN &&
      complaint.citizenId._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own complaints.',
      });
    }

    if (
      req.user.role === ROLES.OFFICIAL &&
      (!complaint.assignedOfficialId ||
        complaint.assignedOfficialId._id.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This complaint is not assigned to you.',
      });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/complaints/:id
 * Citizen edits their own complaint while status is still Pending.
 */
async function updateComplaint(req, res, next) {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      if (req.file) deleteUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (complaint.citizenId.toString() !== req.user._id.toString()) {
      if (req.file) deleteUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own complaints.',
      });
    }

    if (complaint.status !== 'Pending') {
      if (req.file) deleteUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: `Cannot edit complaint once it is ${complaint.status}. Only Pending complaints can be edited.`,
      });
    }

    const { title, description, category, location, area } = req.body;
    if (title !== undefined) complaint.title = title.trim();
    if (description !== undefined) complaint.description = description.trim();
    if (category !== undefined) complaint.category = category.trim();
    if (location !== undefined) complaint.location = location.trim();
    if (area !== undefined) complaint.area = area.trim();

    if (req.file) {
      if (complaint.image) {
        deleteUploadedFile(complaint.image);
      }
      complaint.image = `/uploads/${req.file.filename}`;
    }

    await complaint.save();

    const updated = await Complaint.findById(complaint._id)
      .populate('citizenId', 'name email phone area')
      .populate('assignedOfficialId', 'name email phone department');

    return res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      complaint: updated,
    });
  } catch (error) {
    if (req.file) {
      deleteUploadedFile(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
}

/**
 * DELETE /api/complaints/:id
 * Citizen withdraws their own Pending complaint; Admin can delete any complaint.
 */
async function deleteComplaint(req, res, next) {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    const isOwner = complaint.citizenId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === ROLES.ADMIN;

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You cannot delete this complaint.',
      });
    }

    if (!isAdmin && complaint.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot withdraw complaint once it is ${complaint.status}. Only Pending complaints can be withdrawn.`,
      });
    }

    if (complaint.image) {
      deleteUploadedFile(complaint.image);
    }

    await complaint.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Complaint withdrawn and deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/complaints/:id/status
 * Assigned Official (or Admin) updates complaint status and resolution comment.
 */
async function updateComplaintStatus(req, res, next) {
  try {
    const { status, officialComment } = req.body;

    if (!COMPLAINT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${COMPLAINT_STATUSES.join(', ')}`,
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (
      req.user.role === ROLES.OFFICIAL &&
      (!complaint.assignedOfficialId ||
        complaint.assignedOfficialId.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update complaints assigned to you.',
      });
    }

    complaint.status = status;
    if (officialComment !== undefined) {
      complaint.officialComment = officialComment.trim();
    }

    complaint.statusHistory.push({
      status,
      changedBy: req.user._id,
      comment: officialComment ? officialComment.trim() : `Status updated to ${status}.`,
      changedAt: new Date(),
    });

    await complaint.save();

    const updated = await Complaint.findById(complaint._id)
      .populate('citizenId', 'name email phone area')
      .populate('assignedOfficialId', 'name email phone department')
      .populate('statusHistory.changedBy', 'name role');

    return res.status(200).json({
      success: true,
      message: `Complaint status updated to ${status}.`,
      complaint: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/complaints/:id/assign
 * Admin assigns an official to a complaint.
 */
async function assignOfficial(req, res, next) {
  try {
    const { officialId, officialComment } = req.body;

    const [complaint, official] = await Promise.all([
      Complaint.findById(req.params.id),
      User.findById(officialId),
    ]);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (!official || official.role !== ROLES.OFFICIAL) {
      return res.status(400).json({
        success: false,
        message: 'Selected user is not a valid government official.',
      });
    }

    if (!official.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Selected official account is currently inactive.',
      });
    }

    complaint.assignedOfficialId = official._id;
    if (complaint.status === 'Pending') {
      complaint.status = 'Assigned';
    }
    if (officialComment !== undefined && officialComment.trim()) {
      complaint.officialComment = officialComment.trim();
    }

    complaint.statusHistory.push({
      status: complaint.status,
      changedBy: req.user._id,
      comment:
        officialComment && officialComment.trim()
          ? officialComment.trim()
          : `Assigned to official ${official.name}.`,
      changedAt: new Date(),
    });

    await complaint.save();

    const updated = await Complaint.findById(complaint._id)
      .populate('citizenId', 'name email phone area')
      .populate('assignedOfficialId', 'name email phone department')
      .populate('statusHistory.changedBy', 'name role');

    return res.status(200).json({
      success: true,
      message: `Complaint assigned to ${official.name}.`,
      complaint: updated,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  buildComplaintFilters,
  createComplaint,
  getComplaints,
  getRoleDashboardStats,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
  assignOfficial,
};
