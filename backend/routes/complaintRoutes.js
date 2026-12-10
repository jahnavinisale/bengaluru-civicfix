const express = require('express');
const { body } = require('express-validator');
const {
  createComplaint,
  getComplaints,
  getRoleDashboardStats,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
  assignOfficial,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const { uploadComplaintImage } = require('../middleware/upload');
const { ROLES, COMPLAINT_STATUSES } = require('../config/constants');

const router = express.Router();

const createComplaintValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 5, max: 150 })
    .withMessage('Title must be between 5 and 150 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required')
    .isLength({ max: 200 })
    .withMessage('Location cannot exceed 200 characters'),
  body('area')
    .trim()
    .notEmpty()
    .withMessage('Bengaluru area is required')
    .isLength({ max: 100 })
    .withMessage('Area cannot exceed 100 characters'),
];

const updateComplaintValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 150 })
    .withMessage('Title must be between 5 and 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
  body('location')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Location cannot be empty')
    .isLength({ max: 200 }),
  body('area')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Area cannot be empty')
    .isLength({ max: 100 }),
];

const updateStatusValidation = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(COMPLAINT_STATUSES)
    .withMessage(`Status must be one of: ${COMPLAINT_STATUSES.join(', ')}`),
  body('officialComment')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Official comment cannot exceed 1000 characters'),
];

const assignValidation = [
  body('officialId')
    .trim()
    .notEmpty()
    .withMessage('Official ID is required')
    .isMongoId()
    .withMessage('Invalid Official ID'),
  body('officialComment')
    .optional()
    .trim()
    .isLength({ max: 1000 }),
];

router.use(protect);

router.get('/stats', getRoleDashboardStats);

router.post(
  '/',
  authorize(ROLES.CITIZEN),
  uploadComplaintImage.single('image'),
  createComplaintValidation,
  validateRequest,
  createComplaint
);

router.get('/', getComplaints);
router.get('/:id', getComplaintById);

router.put(
  '/:id',
  authorize(ROLES.CITIZEN),
  uploadComplaintImage.single('image'),
  updateComplaintValidation,
  validateRequest,
  updateComplaint
);

router.delete('/:id', authorize(ROLES.CITIZEN, ROLES.ADMIN), deleteComplaint);

router.patch(
  '/:id/status',
  authorize(ROLES.OFFICIAL, ROLES.ADMIN),
  updateStatusValidation,
  validateRequest,
  updateComplaintStatus
);

router.patch(
  '/:id/assign',
  authorize(ROLES.ADMIN),
  assignValidation,
  validateRequest,
  assignOfficial
);

module.exports = router;
