const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Category = require('../models/Category');
const { ROLES } = require('../config/constants');
const { getAdminDashboardStats } = require('../services/statsService');
const { buildComplaintFilters } = require('./complaintController');

/**
 * GET /api/admin/dashboard
 * Overall statistics, category breakdown, status breakdown, and recent complaints.
 */
async function getDashboard(_req, res, next) {
  try {
    const dashboard = await getAdminDashboardStats();
    return res.status(200).json({
      success: true,
      ...dashboard,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/users
 * View all users (optionally filtered by role, search, or active state).
 */
async function getUsers(req, res, next) {
  try {
    const filter = {};
    if (req.query.role && req.query.role !== 'All') {
      filter.role = req.query.role;
    }
    if (req.query.isActive !== undefined && req.query.isActive !== '') {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(
        req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      );
      filter.$or = [{ name: regex }, { email: regex }, { area: regex }, { phone: regex }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/officials (and /api/admin/users)
 * Admin creates a new official (or user with specified role).
 */
async function createOfficialOrUser(req, res, next) {
  try {
    const { name, email, password, phone, role, department, area } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const targetRole = role && Object.values(ROLES).includes(role) ? role : ROLES.OFFICIAL;

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: phone.trim(),
      role: targetRole,
      department: department ? department.trim() : '',
      area: area ? area.trim() : '',
    });

    return res.status(201).json({
      success: true,
      message: `${targetRole.charAt(0).toUpperCase() + targetRole.slice(1)} account created successfully.`,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/users/:id
 * Admin updates user details, role, department, or active status.
 */
async function updateUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const { name, phone, role, department, area, isActive } = req.body;

    if (
      user._id.toString() === req.user._id.toString() &&
      isActive === false
    ) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own admin account.',
      });
    }

    if (
      user._id.toString() === req.user._id.toString() &&
      role &&
      role !== ROLES.ADMIN
    ) {
      return res.status(400).json({
        success: false,
        message: 'You cannot demote your own admin account.',
      });
    }

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (role !== undefined && Object.values(ROLES).includes(role)) user.role = role;
    if (department !== undefined) user.department = department.trim();
    if (area !== undefined) user.area = area.trim();
    if (isActive !== undefined) user.isActive = Boolean(isActive);

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/admin/users/:id
 * Admin removes a user account (cannot delete self).
 */
async function deleteUser(req, res, next) {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    await user.deleteOne();
    return res.status(200).json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/officials
 * List all officials along with their live assigned complaint workload from MongoDB.
 */
async function getOfficials(_req, res, next) {
  try {
    const [officials, workloadAgg] = await Promise.all([
      User.find({ role: ROLES.OFFICIAL }).sort({ createdAt: -1 }),
      Complaint.aggregate([
        { $match: { assignedOfficialId: { $ne: null } } },
        {
          $group: {
            _id: { officialId: '$assignedOfficialId', status: '$status' },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const workloadMap = new Map();
    for (const row of workloadAgg) {
      const id = row._id.officialId.toString();
      if (!workloadMap.has(id)) {
        workloadMap.set(id, { totalAssigned: 0, inProgress: 0, resolved: 0, pending: 0 });
      }
      const entry = workloadMap.get(id);
      entry.totalAssigned += row.count;
      if (row._id.status === 'In Progress') entry.inProgress += row.count;
      if (row._id.status === 'Resolved') entry.resolved += row.count;
      if (row._id.status === 'Assigned' || row._id.status === 'Pending') entry.pending += row.count;
    }

    const enrichedOfficials = officials.map((official) => {
      const obj = official.toJSON();
      obj.workload = workloadMap.get(official._id.toString()) || {
        totalAssigned: 0,
        inProgress: 0,
        resolved: 0,
        pending: 0,
      };
      return obj;
    });

    return res.status(200).json({
      success: true,
      count: enrichedOfficials.length,
      officials: enrichedOfficials,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/complaints
 * Admin view of all complaints with search & filters.
 */
async function getAllComplaints(req, res, next) {
  try {
    const filter = buildComplaintFilters(req.query);
    if (req.query.assignedOfficialId) {
      filter.assignedOfficialId = req.query.assignedOfficialId;
    }

    const complaints = await Complaint.find(filter)
      .sort({ createdAt: -1 })
      .populate('citizenId', 'name email phone area')
      .populate('assignedOfficialId', 'name email phone department');

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Category management endpoints for Admin.
 */
async function getAdminCategories(_req, res, next) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    const { name, description } = req.body;
    const existing = await Category.findOne({
      name: new RegExp(`^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists.',
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description ? description.trim() : '',
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category,
    });
  } catch (error) {
    next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    const { name, description, isActive } = req.body;
    if (name !== undefined) category.name = name.trim();
    if (description !== undefined) category.description = description.trim();
    if (isActive !== undefined) category.isActive = Boolean(isActive);

    await category.save();
    return res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      category,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    await category.deleteOne();
    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboard,
  getUsers,
  createOfficialOrUser,
  updateUser,
  deleteUser,
  getOfficials,
  getAllComplaints,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
