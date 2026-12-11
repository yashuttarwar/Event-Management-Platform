const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Organization = require("../models/Organization");

function makeToken(org) {
  return jwt.sign({ id: org._id.toString() }, process.env.JWT_SECRET, { expiresIn: "7d" });
}
function safeOrg(org) {
  return { id: org._id, name: org.name, email: org.email, phone: org.phone, description: org.description, logo: org.logo };
}
exports.signup = async (req, res, next) => {
  try {
    const { name, email, phone, password, description } = req.body;
    if (!name || !email || !phone || !password) return res.status(400).json({ message: "Name, email, phone and password are required" });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    const exists = await Organization.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "An account with this email already exists" });
    const hash = await bcrypt.hash(password, 12);
    const org = await Organization.create({ name, email, phone, password: hash, description });
    res.status(201).json({ token: makeToken(org), organization: safeOrg(org) });
  } catch (e) { next(e); }
};
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const org = await Organization.findOne({ email: (email || "").toLowerCase() });
    if (!org || !(await bcrypt.compare(password || "", org.password))) return res.status(401).json({ message: "Invalid email or password" });
    res.json({ token: makeToken(org), organization: safeOrg(org) });
  } catch (e) { next(e); }
};
