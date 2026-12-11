const Event = require("../models/Event");
const Registration = require("../models/Registration");
const crypto = require("crypto");

exports.getEvent = async (req, res, next) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug, published: true }).populate("organization", "name description logo");
    if (!event) return res.status(404).json({ message: "Event not found" });
    const regs = await Registration.aggregate([{ $match: { event: event._id } }, { $group: { _id: "$ticket", count: { $sum: 1 } } }]);
    const used = Object.fromEntries(regs.map(x => [x._id.toString(), x.count]));
    const tickets = event.tickets.map(t => ({ id: t._id, name: t.name, quantity: t.quantity, remaining: Math.max(0, t.quantity - (used[t._id.toString()] || 0)) }));
    res.json({ ...event.toObject(), tickets });
  } catch (e) { next(e); }
};

exports.register = async (req, res, next) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug, published: true });
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (!event.registrationOpen || (event.registrationEnd && new Date(event.registrationEnd) < new Date())) return res.status(400).json({ message: "Registration is closed" });
    const { ticketId, answers = [] } = req.body;
    const ticket = event.tickets.id(ticketId);
    if (!ticket) return res.status(400).json({ message: "Choose a valid ticket category" });
    const used = await Registration.countDocuments({ event: event._id, ticket: ticket._id });
    if (used >= ticket.quantity) return res.status(409).json({ message: "This ticket category is full" });
    const answerMap = new Map(answers.map(a => [a.fieldId, a.value]));
    for (const field of event.formFields) {
      const value = answerMap.get(field._id.toString());
      if (field.required && (value === undefined || value === "" || (Array.isArray(value) && !value.length))) return res.status(400).json({ message: `${field.label} is required` });
      if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return res.status(400).json({ message: `Enter a valid ${field.label}` });
    }
    const cleanAnswers = event.formFields.map(f => ({ label: f.label, value: answerMap.get(f._id.toString()) ?? "" }));
    const registration = await Registration.create({
      event: event._id, ticket: ticket._id,
      registrationCode: `EVT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      answers: cleanAnswers
    });
    res.status(201).json({ message: "Registration successful", registrationCode: registration.registrationCode });
  } catch (e) { next(e); }
};
