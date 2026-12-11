const mongoose = require("mongoose");
const fieldSchema = new mongoose.Schema({
  label: { type: String, required: true },
  type: { type: String, enum: ["text","textarea","email","phone","number","dropdown","radio","checkbox","date"], default: "text" },
  required: { type: Boolean, default: false },
  options: [{ type: String }]
}, { _id: true });

const ticketSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 }
}, { _id: true });

const eventSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  category: { type: String, default: "Other" },
  date: { type: Date, required: true },
  startTime: { type: String, default: "" },
  endTime: { type: String, default: "" },
  venue: { type: String, default: "" },
  mode: { type: String, enum: ["Offline","Online"], default: "Offline" },
  organizerName: { type: String, default: "" },
  contactEmail: { type: String, default: "" },
  bannerUrl: { type: String, default: "" },
  slug: { type: String, unique: true, sparse: true },
  published: { type: Boolean, default: false },
  registrationOpen: { type: Boolean, default: true },
  registrationEnd: { type: Date, default: null },
  sections: [{ title: String, content: String }],
  formFields: [fieldSchema],
  tickets: [ticketSchema]
}, { timestamps: true });
module.exports = mongoose.model("Event", eventSchema);
