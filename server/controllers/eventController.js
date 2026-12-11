const Event = require("../models/Event");
const Registration = require("../models/Registration");
const slugify = require("slugify");

exports.list = async (req, res, next) => {
  try {
    const events = await Event.find({ organization: req.user.id }).sort({ createdAt: -1 });
    const ids = events.map(e => e._id);
    const counts = await Registration.aggregate([{ $match: { event: { $in: ids } } }, { $group: { _id: "$event", count: { $sum: 1 } } }]);
    const map = Object.fromEntries(counts.map(x => [x._id.toString(), x.count]));
    res.json(events.map(e => ({ ...e.toObject(), registrationCount: map[e._id.toString()] || 0 })));
  } catch (e) { next(e); }
};
exports.create = async (req, res, next) => {
  try {
    const { name, date } = req.body;
    if (!name || !date) return res.status(400).json({ message: "Event name and date are required" });
    const event = await Event.create({ ...req.body, organization: req.user.id, published: false });
    res.status(201).json(event);
  } catch (e) { next(e); }
};
exports.getOne = async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.user.id });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.user.id });
    if (!event) return res.status(404).json({ message: "Event not found" });
    const allowed = ["name","description","category","date","startTime","endTime","venue","mode","organizerName","contactEmail","bannerUrl","registrationEnd","sections","formFields","tickets","registrationOpen"];
    allowed.forEach(k => { if (req.body[k] !== undefined) event[k] = req.body[k]; });
    await event.save();
    res.json(event);
  } catch (e) { next(e); }
};
exports.publish = async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.user.id });
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (!event.tickets.length) return res.status(400).json({ message: "Add at least one ticket category before publishing" });
    let slug = slugify(event.name, { lower: true, strict: true }) || "event";
    const existing = await Event.findOne({ slug, _id: { $ne: event._id } });
    if (existing) slug = `${slug}-${event._id.toString().slice(-6)}`;
    event.slug = slug;
    event.published = !event.published;
    await event.save();
    res.json({ published: event.published, slug: event.slug });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try {
    const event = await Event.findOneAndDelete({ _id: req.params.id, organization: req.user.id });
    if (!event) return res.status(404).json({ message: "Event not found" });
    await Registration.deleteMany({ event: event._id });
    res.json({ message: "Event and its registrations deleted" });
  } catch (e) { next(e); }
};
exports.participants = async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.user.id });
    if (!event) return res.status(404).json({ message: "Event not found" });
    const rows = await Registration.find({ event: event._id }).sort({ createdAt: -1 });
    res.json(rows);
  } catch (e) { next(e); }
};
exports.stats = async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.user.id });
    if (!event) return res.status(404).json({ message: "Event not found" });
    const regs = await Registration.find({ event: event._id });
    const ticketStats = event.tickets.map(t => {
      const used = regs.filter(r => r.ticket.toString() === t._id.toString()).length;
      return { name: t.name, capacity: t.quantity, registered: used, remaining: Math.max(0, t.quantity - used) };
    });
    res.json({ totalRegistrations: regs.length, ticketStats });
  } catch (e) { next(e); }
};
