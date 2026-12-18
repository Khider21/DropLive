const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    fileUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    extraData: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", itemSchema);
