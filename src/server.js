require("dotenv").config();

const path = require("path");
const http = require("http");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { initSocket } = require("./config/socket");
const itemRoutes = require("./routes/itemRoutes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));
app.use("/api/items", itemRoutes);
app.use(errorHandler);

initSocket(server);

async function startServer() {
  try {
    await connectDB();
    server.listen(PORT, () => console.log(`DropLive running at http://localhost:${PORT}`));
  } catch (error) {
    console.error("Could not start server:", error.message);
    process.exit(1);
  }
}

startServer();
