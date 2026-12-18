
const express = require("express");
const router = express.Router();

const {
  createItem,
  getItems,
  getMyReports,
  updateItem,
  deleteItem
} = require("../controllers/itemController");

const verifyToken = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// Create Lost or Found report
router.post("/", verifyToken, upload.single("image"), createItem);

// Get all active reports
router.get("/", getItems);

// Get reports submitted by logged-in user
router.get("/my-reports", verifyToken, getMyReports);

// Update an existing report
router.put("/:id", verifyToken, updateItem);

// Delete an existing report
router.delete("/:id", verifyToken, deleteItem);

module.exports = router;
