const mongoose = require("mongoose");
const registrationSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
  ticket: { type: mongoose.Schema.Types.ObjectId, required: true },
  registrationCode: { type: String, unique: true, required: true },
  answers: [{ label: String, value: mongoose.Schema.Types.Mixed }]
}, { timestamps: true });
module.exports = mongoose.model("Registration", registrationSchema);
