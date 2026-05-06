import { Router } from "express";
import { authMiddleware, AuthenticatedRequest } from "../middleware.js";
import { db } from "../db.js";
import crypto from "crypto";

const router = Router();
router.use(authMiddleware);

// Get all businesses for a user
router.get("/", (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;
  
  let businesses;
  if (role === 'admin' || role === 'staff') {
    businesses = db.prepare("SELECT * FROM businesses ORDER BY created_at DESC").all();
  } else {
    businesses = db.prepare("SELECT * FROM businesses WHERE user_id = ? ORDER BY created_at DESC").all(userId);
  }
  
  res.json(businesses);
});

// Create a new business and trigger the Hybrid Distribution Engine
router.post("/", (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { name, address, phone, email, website, category, description } = req.body;
  const businessId = crypto.randomUUID();

  try {
    db.prepare(`
      INSERT INTO businesses (id, user_id, name, address, phone, email, website, category, description) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(businessId, userId, name, address, phone, email, website, category, description);

    // Hybrid Distribution Engine Trigger (Simulation)
    const platforms = [
        { name: 'google', type: 'api' }, 
        { name: 'facebook', type: 'api' }, 
        { name: 'apple', type: 'manual' },
        { name: 'yelp', type: 'manual' }
    ];

    const listingsStmt = db.prepare("INSERT INTO listings (id, business_id, platform, type, status) VALUES (?, ?, ?, ?, ?)");
    const tasksStmt = db.prepare("INSERT INTO tasks (id, listing_id, status) VALUES (?, ?, ?)");

    platforms.forEach(p => {
        const listingId = crypto.randomUUID();
        listingsStmt.run(listingId, businessId, p.name, p.type, 'pending');

        if (p.type === 'manual') {
            tasksStmt.run(crypto.randomUUID(), listingId, 'pending');
        } else {
            // Simulate async API call processing for API-capable directories
            setTimeout(() => {
                db.prepare("UPDATE listings SET status = 'live', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(listingId);
                // Also log to api_logs
                db.prepare("INSERT INTO api_logs (id, listing_id, response_payload, status_code) VALUES (?, ?, ?, ?)").run(crypto.randomUUID(), listingId, JSON.stringify({ success: true, ref: 'mock_api_success' }), 200);
            }, 3000); // 3-second simulation delay
        }
    });

    res.json({ success: true, businessId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create business" });
  }
});

// Get business details including listings
router.get("/:id", (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const business = db.prepare("SELECT * FROM businesses WHERE id = ?").get(id);
  
  if (!business) return res.status(404).json({ error: "Not found" });

  const listings = db.prepare(`
    SELECT l.*, t.id as task_id, t.assigned_to_user_id, t.status as task_status 
    FROM listings l 
    LEFT JOIN tasks t ON l.id = t.listing_id 
    WHERE l.business_id = ?
  `).all(id);

  res.json({ business, listings });
});

export default router;
