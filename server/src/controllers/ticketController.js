import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import { canChangeStatus } from "../utils/statusFlow.js";
import { isValidPriority } from "../utils/ticketValidation.js";

const ticketDetails = [
  { path: "createdBy", select: "name email" },
  { path: "assignedTo", select: "name email" },
  { path: "statusHistory.changedBy", select: "name role" },
];

export async function createTicket(req, res, next) {
  try {
    const { title, description, priority = "medium" } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    if (!isValidPriority(priority)) {
      return res.status(400).json({ message: "Please select a valid priority" });
    }

    // createdBy always comes from the JWT. We never trust a user-provided ID.
    const ticket = await Ticket.create({
      title: title.trim(),
      description: description.trim(),
      createdBy: req.user._id,
      priority,
      status: "unassigned",
      statusHistory: [
        {
          status: "unassigned",
          changedBy: req.user._id,
          note: "Ticket created",
        },
      ],
    });

    await ticket.populate(ticketDetails);
    res.status(201).json(ticket);
  } catch (error) {
    next(error);
  }
}

export async function getMyTickets(req, res, next) {
  try {
    // This filter prevents users from seeing other users' tickets.
    const tickets = await Ticket.find({ createdBy: req.user._id })
      .populate(ticketDetails)
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (error) {
    next(error);
  }
}

export async function getAllTickets(req, res, next) {
  try {
    const tickets = await Ticket.find()
      .populate(ticketDetails)
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (error) {
    next(error);
  }
}

export async function getAssignedTickets(req, res, next) {
  try {
    // An engineer only gets tickets assigned to their own account.
    const tickets = await Ticket.find({ assignedTo: req.user._id })
      .populate(ticketDetails)
      .sort({ updatedAt: -1 });

    res.json(tickets);
  } catch (error) {
    next(error);
  }
}

export async function assignTicket(req, res, next) {
  try {
    const { engineerId } = req.body;

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    if (ticket.status === "resolved") {
      return res.status(400).json({ message: "A resolved ticket is final and cannot be reassigned" });
    }

    // Important server-side check: assignedTo must really be an engineer.
    const engineer = await User.findOne({ _id: engineerId, role: "engineer" });
    if (!engineer) {
      return res.status(400).json({ message: "Please select a valid engineer" });
    }

    ticket.assignedTo = engineer._id;
    ticket.status = "pending";
    ticket.statusHistory.push({
      status: "pending",
      changedBy: req.user._id,
      note: `Assigned to ${engineer.name}`,
    });

    await ticket.save();
    await ticket.populate(ticketDetails);
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

export async function updateTicketStatus(req, res, next) {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    // The logged-in engineer must be the engineer currently assigned.
    if (!ticket.assignedTo || ticket.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can update only your assigned tickets" });
    }

    if (!canChangeStatus(ticket.status, status)) {
      return res.status(400).json({
        message: `Status cannot change from ${ticket.status} to ${status}`,
      });
    }

    ticket.status = status;
    ticket.statusHistory.push({
      status,
      changedBy: req.user._id,
      note: "Status updated by engineer",
    });

    await ticket.save();
    await ticket.populate(ticketDetails);
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}
