import express from "express";
import { getEngineers, getUsers } from "../controllers/userController.js";
import { allowRoles, protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, allowRoles("admin"), getUsers);
router.get("/engineers", protect, allowRoles("admin"), getEngineers);

export default router;
