import { Router } from "express";
import { authMiddleware, AuthenticatedRequest, roleMiddleware } from "../middleware.js";
import { db } from "../db.js";

const router = Router();
router.use(authMiddleware);

// Get all tasks (Admin/Staff only)
router.get("/", roleMiddleware(['admin', 'staff']), (req: AuthenticatedRequest, res) => {
  const tasks = db.prepare(`
    SELECT t.*, l.platform, l.status as listing_status, b.name as business_name, b.id as business_id
    FROM tasks t
    JOIN listings l ON t.listing_id = l.id
    JOIN businesses b ON l.business_id = b.id
    ORDER BY t.created_at DESC
  `).all();
  res.json(tasks);
});

// Update a task (Staff assigns to self or marks complete with proof)
router.put("/:id", roleMiddleware(['admin', 'staff']), (req: AuthenticatedRequest, res) => {
  const taskId = req.params.id;
  const { status, proof_url, notes, assigned_to_user_id } = req.body;

  try {
    // If completing the task, also mark listing as live
    if (status === 'completed') {
        const task = db.prepare("SELECT listing_id FROM tasks WHERE id = ?").get(taskId) as any;
        if (task && task.listing_id) {
            db.prepare("UPDATE listings SET status = 'live', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(task.listing_id);
        }
    }

    db.prepare(`
        UPDATE tasks 
        SET status = COALESCE(?, status), 
            proof_url = COALESCE(?, proof_url), 
            notes = COALESCE(?, notes),
            assigned_to_user_id = COALESCE(?, assigned_to_user_id),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(status, proof_url, notes, assigned_to_user_id, taskId);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update task" });
  }
});

export default router;
