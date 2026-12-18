
const db = require("../config/db");

// Create Lost or Found Item Report
const createItem = async (req, res) => {
  try {
    const {
      item_name,
      category,
      description,
      report_type,
      location,
      event_date,
      contact_phone,
      
    } = req.body;
    const image_url = req.file
  ? `/uploads/${req.file.filename}`
  : null;

    if (!item_name || !category || !report_type || !location) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
    }

    if (!["LOST", "FOUND"].includes(report_type)) {
      return res.status(400).json({
        success: false,
        message: "Report type must be LOST or FOUND"
      });
    }

    const [result] = await db.query(
      `INSERT INTO items
      (user_id, item_name, category, description,
       report_type, location, event_date,
       contact_phone, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        item_name,
        category,
        description || null,
        report_type,
        location,
        event_date || null,
        contact_phone || null,
        image_url || null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Item report created successfully!",
      item_id: result.insertId
    });

  } catch (error) {
    console.error("Create item error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to create item report"
    });
  }
};

// Get all active reports
const getItems = async (req, res) => {
  try {
    const [items] = await db.query(`
      SELECT items.*, users.full_name AS reported_by
      FROM items
      JOIN users ON items.user_id = users.id
      WHERE items.status = 'ACTIVE'
      ORDER BY items.created_at DESC
    `);

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });

  } catch (error) {
    console.error("Get items error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch items"
    });
  }
};

// Get logged-in user's reports
const getMyReports = async (req, res) => {
  try {
    const [items] = await db.query(
      `SELECT * FROM items
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });

  } catch (error) {
    console.error("My Reports error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch your reports"
    });
  }
};

// Update an existing report
const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      item_name,
      category,
      description,
      location,
      event_date,
      contact_phone
    } = req.body;

    const [result] = await db.query(
      `UPDATE items
       SET item_name = ?,
           category = ?,
           description = ?,
           location = ?,
           event_date = ?,
           contact_phone = ?
       WHERE id = ? AND user_id = ?`,
      [
        item_name,
        category,
        description,
        location,
        event_date || null,
        contact_phone || null,
        id,
        req.user.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Report not found or unauthorized"
      });
    }

    res.json({
      success: true,
      message: "Report updated successfully"
    });

  } catch (error) {
    console.error("Update item error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update report"
    });
  }
};

// Delete an existing report
const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM items WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Report not found or unauthorized"
      });
    }

    res.json({
      success: true,
      message: "Report deleted successfully"
    });

  } catch (error) {
    console.error("Delete item error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete report"
    });
  }
  
};

module.exports = {
  createItem,
  getItems,
  getMyReports,
  updateItem,
  deleteItem
};
