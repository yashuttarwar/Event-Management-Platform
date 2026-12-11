const router = require("express").Router();
const c = require("../controllers/publicController");
router.get("/events/:slug", c.getEvent);
router.post("/events/:slug/register", c.register);
module.exports = router;
