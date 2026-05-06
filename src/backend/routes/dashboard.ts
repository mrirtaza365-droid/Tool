import { Router } from "express";
import { authMiddleware, AuthenticatedRequest } from "../middleware.js";
import { db } from "../db.js";

const router = Router();
router.use(authMiddleware);

router.get("/stats", (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;

  try {
    let stats: any = {};
    if (role === 'admin' || role === 'staff') {
        stats.totalBusinesses = db.prepare("SELECT COUNT(*) as count FROM businesses").get() as any;
        stats.totalListings = db.prepare("SELECT COUNT(*) as count FROM listings").get() as any;
        stats.pendingTasks = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE status = 'pending'").get() as any;
        stats.liveListings = db.prepare("SELECT COUNT(*) as count FROM listings WHERE status = 'live'").get() as any;
    } else {
        // Owner view
        stats.totalBusinesses = db.prepare("SELECT COUNT(*) as count FROM businesses WHERE user_id = ?").get(userId) as any;
        stats.totalListings = db.prepare(`
            SELECT COUNT(l.id) as count 
            FROM listings l 
            JOIN businesses b ON l.business_id = b.id 
            WHERE b.user_id = ?
        `).get(userId) as any;
        stats.liveListings = db.prepare(`
            SELECT COUNT(l.id) as count 
            FROM listings l 
            JOIN businesses b ON l.business_id = b.id 
            WHERE b.user_id = ? AND l.status = 'live'
        `).get(userId) as any;
    }
    
    // Normalize response
    res.json({
        totalBusinesses: stats.totalBusinesses.count,
        totalListings: stats.totalListings.count,
        liveListings: stats.liveListings.count,
        pendingTasks: stats.pendingTasks ? stats.pendingTasks.count : 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to load stats" });
  }
});

export default router;
