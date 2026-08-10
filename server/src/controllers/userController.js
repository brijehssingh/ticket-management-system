import User from "../models/User.js";

export async function getEngineers(req, res, next) {
  try {
    const engineers = await User.find({ role: "engineer" })
      .select("name email role")
      .sort({ name: 1 });

    res.json(engineers);
  } catch (error) {
    next(error);
  }
}
