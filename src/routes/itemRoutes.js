const express = require("express");
const upload = require("../middlewares/upload");
const controller = require("../controllers/itemController");

const router = express.Router();

router.get("/quote", controller.getQuote);
router.get("/", controller.getItems);
router.post("/", upload.single("file"), controller.createItem);
router.put("/:id", upload.single("file"), controller.updateItem);
router.delete("/:id", controller.deleteItem);

module.exports = router;
