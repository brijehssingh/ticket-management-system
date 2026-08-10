import express from "express";
import {
  assignTicket,
  createTicket,
  getAllTickets,
  getAssignedTickets,
  getMyTickets,
  updateTicketStatus,
} from "../controllers/ticketController.js";
import { allowRoles, protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, allowRoles("user"), createTicket);
router.get("/my", protect, allowRoles("user"), getMyTickets);
router.get("/all", protect, allowRoles("admin"), getAllTickets);
router.get("/assigned", protect, allowRoles("engineer"), getAssignedTickets);
router.patch("/:id/assign", protect, allowRoles("admin"), assignTicket);
router.patch("/:id/status", protect, allowRoles("engineer"), updateTicketStatus);

export default router;
