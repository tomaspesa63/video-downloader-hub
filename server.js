require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;
// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5500",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
}));app.use(express.json({ limit: "10kb" }));
// Home route
app.get("/", (req, res) => {
    res.send("VideoHub Backend is running!");
});

// API status
app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        message: "VideoHub API is working!"
    });
});

// Test route
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Server test successful!"
    });
});

// Analyze video URL
app.post("/api/analyze", (req, res) => {
    const { videoUrl } = req.body || {};

    if (!videoUrl || typeof videoUrl !== "string") {
        return res.status(400).json({
            success: false,
            message: "Video URL is required."
        });
    }

    let parsedUrl;

    try {
        parsedUrl = new URL(videoUrl.trim());
    } catch {
        return res.status(400).json({
            success: false,
            message: "Invalid video URL."
        });
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return res.status(400).json({
            success: false,
            message: "Invalid URL protocol."
        });
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    let platform = null;

    if (
        hostname === "youtube.com" ||
        hostname.endsWith(".youtube.com") ||
        hostname === "youtu.be"
    ) {
        platform = "YouTube";
    } else if (
        hostname === "facebook.com" ||
        hostname.endsWith(".facebook.com") ||
        hostname === "fb.watch"
    ) {
        platform = "Facebook";
    } else if (
        hostname === "tiktok.com" ||
        hostname.endsWith(".tiktok.com")
    ) {
        platform = "TikTok";
    }

    if (!platform) {
    const isTestMp4 =
        parsedUrl.protocol === "https:" &&
        parsedUrl.hostname === "samplelib.com" &&
        parsedUrl.pathname === "/lib/preview/mp4/sample-5s.mp4";

    if (isTestMp4) {
        platform = "Direct MP4";
    } else {
        return res.status(400).json({
            success: false,
            message: "Unsupported platform."
        });
    }
}
    return res.json({
        success: true,
        platform: platform,
        videoUrl: parsedUrl.href,
        status: "Link recognized - Not verified"
    });
});
// Get YouTube video information
app.get("/api/metadata", async (req, res) => {
    console.log("METADATA ROUTE REACHED");
    const videoUrl = req.query.url;

    if (!videoUrl) {
        return res.status(400).json({
            success: false,
            message: "Video URL is required."
        });
    }

    let parsedUrl;

    try {
        parsedUrl = new URL(videoUrl);
    } catch {
        return res.status(400).json({
            success: false,
            message: "Invalid video URL."
        });
    }

    const hostname = parsedUrl.hostname.toLowerCase();

    const isYouTube =
        hostname === "youtube.com" ||
        hostname.endsWith(".youtube.com") ||
        hostname === "youtu.be";

    if (
        !isYouTube ||
        !["http:", "https:"].includes(parsedUrl.protocol)
    ) {
        return res.status(400).json({
            success: false,
            message: "Only YouTube links are supported."
        });
    }

    try {
        const apiUrl =
            "https://www.youtube.com/oembed?url=" +
            encodeURIComponent(parsedUrl.href) +
            "&format=json";

const response = await fetch(apiUrl, {
    signal: AbortSignal.timeout(10000)
});
        if (!response.ok) {
            return res.status(404).json({
                success: false,
                message: "Video information is unavailable."
            });
        }

        const data = await response.json();

        return res.json({
            success: true,
            title: data.title,
            author: data.author_name,
            thumbnail: data.thumbnail_url,
            provider: data.provider_name
        });

   } catch (error) {
    console.error("Metadata Error:", error.message);

    return res.status(500).json({
        success: false,
        message: "Could not retrieve video information. Please try again."
    });
}
});
// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found."
    });
});

// Start server
if (process.env.NODE_ENV !== "production") {
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

module.exports = app;