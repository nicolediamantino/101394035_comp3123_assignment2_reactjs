const express = require("express");
const Employee = require("../models/Employee");
const auth = require("../middleware/auth");
const logSecurityEvent = require("../middleware/logger");

const {
  uploadProfilePicture,
  saveProfilePicture,
  deleteProfilePicture,
} = require("../middleware/upload");

const {
  body,
  param,
  query,
  validationResult,
} = require("express-validator");

const router = express.Router();

// All employee routes require authentication
router.use(auth);

// Employee validation
const employeeValidation = [
  body("first_name")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("First name must be between 2 and 50 characters"),

  body("last_name")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Last name must be between 2 and 50 characters"),

  body("email")
    .isEmail()
    .withMessage("Valid email is required"),

  body("position")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Position must be between 2 and 100 characters"),

  body("salary")
    .isFloat({ gt: 0 })
    .withMessage("Salary must be a positive number")
    .toFloat(),

  body("date_of_joining")
    .isISO8601({ strict: true })
    .withMessage("Valid date of joining is required"),

  body("department")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Department must be between 2 and 100 characters"),
];

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    logSecurityEvent(
      "VALIDATION_FAILED",
      `route=${req.method} ${req.path} errors=${errors
        .array()
        .map((error) => error.msg)
        .join(", ")}`
    );

    return res.status(400).json({
      errors: errors.array().map((error) => ({
        field: error.path,
        msg: error.msg,
      })),
    });
  }

  next();
};

// Only accept permitted employee fields
const getEmployeeData = (body) => ({
  first_name: body.first_name,
  last_name: body.last_name,
  email: body.email,
  position: body.position,
  salary: body.salary,
  date_of_joining: body.date_of_joining,
  department: body.department,
});

// Escape regular expression characters
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Handle duplicate employee emails
const handleError = (error, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({
      message: "Employee email already exists",
    });
  }

  next(error);
};

// ========================================
// POST - Create Employee
// ========================================

router.post(
  "/employees",
  uploadProfilePicture,
  employeeValidation,
  validate,
  async (req, res, next) => {
    let picturePath = "";

    try {
      picturePath = await saveProfilePicture(req.file);

      const employee = new Employee({
        ...getEmployeeData(req.body),
        profile_picture: picturePath,
        user_id: req.userId,
      });

      await employee.save();

      res.status(201).json({
        message: "Employee created successfully",
        employee,
      });
    } catch (error) {
      await deleteProfilePicture(picturePath);
      handleError(error, res, next);
    }
  }
);

// ========================================
// GET - All Employees
// ========================================

router.get("/employees", async (req, res, next) => {
  try {
    const employees = await Employee.find({
      user_id: req.userId,
    }).sort({ created_at: -1 });

    res.status(200).json(employees);
  } catch (error) {
    next(error);
  }
});

// ========================================
// GET - Search Employees
// Must be before /employees/:eid
// ========================================

router.get(
  "/employees/search",
  [
    query("department")
      .optional()
      .isString()
      .bail()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage("Invalid department search"),

    query("position")
      .optional()
      .isString()
      .bail()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage("Invalid position search"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { department, position } = req.query;

      if (!department && !position) {
        return res.status(400).json({
          message: "Provide a department or position",
        });
      }

      const filter = {
        user_id: req.userId,
      };

      if (department) {
        filter.department = {
          $regex: escapeRegex(department),
          $options: "i",
        };
      }

      if (position) {
        filter.position = {
          $regex: escapeRegex(position),
          $options: "i",
        };
      }

      const employees = await Employee.find(filter);

      res.status(200).json(employees);
    } catch (error) {
      next(error);
    }
  }
);

// ========================================
// GET - Employee by ID
// ========================================

router.get(
  "/employees/:eid",
  [
    param("eid")
      .isMongoId()
      .withMessage("Invalid employee ID"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const employee = await Employee.findOne({
        _id: req.params.eid,
        user_id: req.userId,
      });

      if (!employee) {
        logSecurityEvent(
          "AUTHORIZATION_DENIED_OR_NOT_FOUND",
          `userId=${req.userId} employeeId=${req.params.eid}`
        );

        return res.status(404).json({
          message: "Employee not found",
        });
      }

      res.status(200).json(employee);
    } catch (error) {
      next(error);
    }
  }
);

// ========================================
// PUT - Update Employee
// ========================================

router.put(
  "/employees/:eid",
  [
    param("eid")
      .isMongoId()
      .withMessage("Invalid employee ID"),
  ],
  validate,
  uploadProfilePicture,
  employeeValidation,
  validate,
  async (req, res, next) => {
    let newPicture = "";

    try {
      const existingEmployee = await Employee.findOne({
        _id: req.params.eid,
        user_id: req.userId,
      });

      if (!existingEmployee) {
        return res.status(404).json({
          message: "Employee not found",
        });
      }

      const updateData = getEmployeeData(req.body);

      if (req.file) {
        newPicture = await saveProfilePicture(req.file);
        updateData.profile_picture = newPicture;
      }

      const previousEmployee = await Employee.findOneAndUpdate(
        {
          _id: req.params.eid,
          user_id: req.userId,
        },
        { $set: updateData },
        {
          returnDocument: "before",
          runValidators: true,
        }
      );

      if (!previousEmployee) {
        await deleteProfilePicture(newPicture);

        return res.status(404).json({
          message: "Employee not found",
        });
      }

      if (newPicture) {
        await deleteProfilePicture(
          previousEmployee.profile_picture
        );
      }

      const updatedEmployee = {
        ...previousEmployee.toObject(),
        ...updateData,
      };

      res.status(200).json({
        message: "Employee updated successfully",
        employee: updatedEmployee,
      });
    } catch (error) {
      await deleteProfilePicture(newPicture);
      handleError(error, res, next);
    }
  }
);

// ========================================
// DELETE - Employee
// ========================================

router.delete(
  "/employees",
  [
    query("eid")
      .isMongoId()
      .withMessage("Invalid employee ID"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const employee = await Employee.findOneAndDelete({
        _id: req.query.eid,
        user_id: req.userId,
      });

      if (!employee) {
        return res.status(404).json({
          message: "Employee not found",
        });
      }

      await deleteProfilePicture(employee.profile_picture);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;