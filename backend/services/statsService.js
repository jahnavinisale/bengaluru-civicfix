const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { ROLES, COMPLAINT_STATUSES } = require('../config/constants');

/**
 * Compute status counts for a given match filter using MongoDB aggregation.
 */
async function getComplaintCountsByMatch(matchFilter = {}) {
  const grouped = await Complaint.aggregate([
    { $match: matchFilter },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const countsByStatus = {};
  for (const status of COMPLAINT_STATUSES) {
    countsByStatus[status] = 0;
  }
  for (const row of grouped) {
    countsByStatus[row._id] = row.count;
  }

  const total = Object.values(countsByStatus).reduce((sum, n) => sum + n, 0);

  return {
    total,
    pending: countsByStatus['Pending'],
    assigned: countsByStatus['Assigned'],
    inProgress: countsByStatus['In Progress'],
    resolved: countsByStatus['Resolved'],
    rejected: countsByStatus['Rejected'],
    countsByStatus,
  };
}

/**
 * Citizen dashboard statistics from MongoDB.
 */
async function getCitizenStats(citizenId) {
  const objectId = new mongoose.Types.ObjectId(citizenId);
  const counts = await getComplaintCountsByMatch({ citizenId: objectId });

  return {
    totalComplaints: counts.total,
    pendingComplaints: counts.pending,
    assignedComplaints: counts.assigned,
    inProgressComplaints: counts.assigned + counts.inProgress,
    activeInProgressOnly: counts.inProgress,
    resolvedComplaints: counts.resolved,
    rejectedComplaints: counts.rejected,
  };
}

/**
 * Official dashboard statistics from MongoDB.
 */
async function getOfficialStats(officialId) {
  const objectId = new mongoose.Types.ObjectId(officialId);
  const counts = await getComplaintCountsByMatch({ assignedOfficialId: objectId });

  return {
    assignedComplaints: counts.total,
    pendingTasks: counts.assigned + counts.pending,
    inProgressTasks: counts.inProgress,
    resolvedTasks: counts.resolved,
    rejectedTasks: counts.rejected,
  };
}

/**
 * Admin overall dashboard statistics, charts, and recent complaints from MongoDB.
 */
async function getAdminDashboardStats() {
  const [
    totalCitizens,
    totalOfficials,
    overallCounts,
    categoryAgg,
    areaAgg,
    recentComplaints,
  ] = await Promise.all([
    User.countDocuments({ role: ROLES.CITIZEN }),
    User.countDocuments({ role: ROLES.OFFICIAL }),
    getComplaintCountsByMatch({}),
    Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    Complaint.aggregate([
      { $group: { _id: '$area', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 10 },
    ]),
    Complaint.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('citizenId', 'name email area')
      .populate('assignedOfficialId', 'name email department'),
  ]);

  const categoryBreakdown = categoryAgg.map((item) => ({
    category: item._id,
    count: item.count,
  }));

  const statusBreakdown = COMPLAINT_STATUSES.map((status) => ({
    status,
    count: overallCounts.countsByStatus[status] || 0,
  }));

  const areaBreakdown = areaAgg.map((item) => ({
    area: item._id,
    count: item.count,
  }));

  return {
    overview: {
      totalCitizens,
      totalOfficials,
      totalComplaints: overallCounts.total,
      pendingComplaints: overallCounts.pending,
      assignedComplaints: overallCounts.assigned,
      inProgressComplaints: overallCounts.inProgress,
      resolvedComplaints: overallCounts.resolved,
      rejectedComplaints: overallCounts.rejected,
    },
    categoryBreakdown,
    statusBreakdown,
    areaBreakdown,
    recentComplaints,
  };
}

module.exports = {
  getCitizenStats,
  getOfficialStats,
  getAdminDashboardStats,
};
