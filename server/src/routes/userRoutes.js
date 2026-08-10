import express from "express";
import { getEngineers } from "../controllers/userController.js";
import { allowRoles, protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/engineers", protect, allowRoles("admin"), getEngineers);

export default router;
