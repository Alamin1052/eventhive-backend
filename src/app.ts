
import express from "express";
import cors from "cors";

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running",
    });
});

export default app;
