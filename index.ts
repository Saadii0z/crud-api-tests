import express from "express";
import connectDB from "./config/db.ts";
import productRoute from "./routes/product.route.ts";

process.loadEnvFile(".env");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

//middleware
app.get("/", (req, res) => {
  res.send("Hello from the Node API server, updated again.");
});

//route
app.use("/api/products", productRoute);

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  });
