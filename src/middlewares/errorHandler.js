function errorHandler(error, req, res, next) {
  console.error(error);

  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File must be 5MB or smaller" });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid item id" });
  }

  res.status(error.status || 500).json({
    message: error.message || "Something went wrong",
  });
}

module.exports = errorHandler;
