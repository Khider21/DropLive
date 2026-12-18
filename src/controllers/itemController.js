const Item = require("../models/Item");
const cloudinary = require("../config/cloudinary");
const { getIO } = require("../config/socket");
const { getRandomQuote } = require("../services/integrationService");

function uploadToCloudinary(fileBuffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "droplive", resource_type: "image" },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(fileBuffer);
  });
}

async function getItems(req, res, next) {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
}

async function createItem(req, res, next) {
  let uploadedFile;
  try {
    if (!req.file) return res.status(400).json({ message: "Please choose an image" });
    if (!req.body.title?.trim()) return res.status(400).json({ message: "Title is required" });

    uploadedFile = await uploadToCloudinary(req.file.buffer);
    const item = await Item.create({
      title: req.body.title,
      description: req.body.description,
      fileUrl: uploadedFile.secure_url,
      publicId: uploadedFile.public_id,
    });

    getIO().emit("item_created", item);
    res.status(201).json(item);
  } catch (error) {
    // Do not leave an unused Cloudinary image when saving to MongoDB fails.
    if (uploadedFile?.public_id) await cloudinary.uploader.destroy(uploadedFile.public_id).catch(() => {});
    next(error);
  }
}

async function updateItem(req, res, next) {
  let newFile;
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    const oldPublicId = item.publicId;
    if (req.file) {
      newFile = await uploadToCloudinary(req.file.buffer);
      item.fileUrl = newFile.secure_url;
      item.publicId = newFile.public_id;
    }

    if (req.body.title !== undefined) item.title = req.body.title;
    if (req.body.description !== undefined) item.description = req.body.description;
    await item.save();

    // The new item is already saved, so failure to clean the old image
    // should not make us delete the new image too.
    if (newFile) {
      await cloudinary.uploader.destroy(oldPublicId).catch((error) => {
        console.error("Could not delete the old Cloudinary image:", error.message);
      });
      newFile = null;
    }
    getIO().emit("item_updated", item);
    res.json(item);
  } catch (error) {
    if (newFile?.public_id) await cloudinary.uploader.destroy(newFile.public_id).catch(() => {});
    next(error);
  }
}

async function deleteItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    await cloudinary.uploader.destroy(item.publicId);
    await item.deleteOne();
    getIO().emit("item_deleted", item._id.toString());
    res.json({ message: "Item deleted" });
  } catch (error) {
    next(error);
  }
}

async function getQuote(req, res, next) {
  try {
    res.json(await getRandomQuote());
  } catch (error) {
    error.message = "Could not load the quote right now";
    next(error);
  }
}

module.exports = { getItems, createItem, updateItem, deleteItem, getQuote };
