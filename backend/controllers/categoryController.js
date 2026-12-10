const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { DEFAULT_CATEGORIES, BENGALURU_AREAS, COMPLAINT_STATUSES, ROLES } = require('../config/constants');

/**
 * GET /api/categories
 * Public endpoint returning active civic categories, Bengaluru areas, statuses,
 * and live public summary counts from MongoDB.
 */
async function getPublicMetadata(_req, res, next) {
  try {
    let categories = await Category.find({ isActive: true }).sort({ name: 1 });

    if (categories.length === 0) {
      const existingCount = await Category.countDocuments();
      if (existingCount === 0) {
        await Category.insertMany(DEFAULT_CATEGORIES);
        categories = await Category.find({ isActive: true }).sort({ name: 1 });
      }
    }

    const [totalComplaints, resolvedComplaints, totalOfficials] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Resolved' }),
      User.countDocuments({ role: ROLES.OFFICIAL, isActive: true }),
    ]);

    return res.status(200).json({
      success: true,
      categories,
      areas: BENGALURU_AREAS,
      statuses: COMPLAINT_STATUSES,
      summary: {
        totalComplaints,
        resolvedComplaints,
        totalOfficials,
        areasCovered: BENGALURU_AREAS.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getPublicMetadata };
