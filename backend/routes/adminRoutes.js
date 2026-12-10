const express = require('express');
const { body } = require('express-validator');
const {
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
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const { ROLES } = require('../config/constants');

const router = express.Router();

const createOfficialValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .withMessage('Password must include at least one letter and one number'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9+\-\s]{8,15}$/)
    .withMessage('Valid phone number is required'),
  body('role')
    .optional()
    .isIn(Object.values(ROLES))
    .withMessage('Invalid role'),
  body('department').optional().trim().isLength({ max: 100 }),
  body('area').optional().trim().isLength({ max: 100 }),
];

const updateUserValidation = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }),
  body('phone').optional().trim().matches(/^[0-9+\-\s]{8,15}$/),
  body('role').optional().isIn(Object.values(ROLES)),
  body('department').optional().trim().isLength({ max: 100 }),
  body('area').optional().trim().isLength({ max: 100 }),
  body('isActive').optional().isBoolean(),
];

const categoryValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Category name must be between 2 and 80 characters'),
  body('description').optional().trim().isLength({ max: 300 }),
];

router.use(protect, authorize(ROLES.ADMIN));

router.get('/dashboard', getDashboard);

router.get('/users', getUsers);
router.post('/users', createOfficialValidation, validateRequest, createOfficialOrUser);
router.put('/users/:id', updateUserValidation, validateRequest, updateUser);
router.delete('/users/:id', deleteUser);

router.get('/officials', getOfficials);
router.post('/officials', createOfficialValidation, validateRequest, createOfficialOrUser);

router.get('/complaints', getAllComplaints);

router.get('/categories', getAdminCategories);
router.post('/categories', categoryValidation, validateRequest, createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
