const videoUrl = document.getElementById("videoUrl");
const analyzeBtn = document.getElementById("analyzeBtn");
const downloadBtn = document.getElementById("downloadBtn");
const message = document.getElementById("message");

const videoResult = document.getElementById("videoResult");
const resultPlatform = document.getElementById("resultPlatform");
const resultUrl = document.getElementById("resultUrl");
const resultStatus = document.getElementById("resultStatus");

const resultTitle = document.getElementById("resultTitle");
const resultAuthor = document.getElementById("resultAuthor");
const resultThumbnail = document.getElementById("resultThumbnail");
function isDirectMp4Url(url) {
    return (
        url.protocol === "https:" &&
        url.pathname.toLowerCase().endsWith(".mp4")
    );
}
// Detect supported platform
function detectPlatform(url) {
    const hostname = url.hostname.toLowerCase();

    if (
        hostname === "youtube.com" ||
        hostname.endsWith(".youtube.com") ||
        hostname === "youtu.be"
    ) {
        return "YouTube";
    }

    if (
        hostname === "facebook.com" ||
        hostname.endsWith(".facebook.com") ||
        hostname === "fb.watch"
    ) {
        return "Facebook";
    }

    if (
        hostname === "tiktok.com" ||
        hostname.endsWith(".tiktok.com")
    ) {
        return "TikTok";
    }

    return null;
}

// Show message
function showMessage(text, type) {
    message.textContent = text;

    if (type === "error") {
        message.style.color = "#f87171";
    } else if (type === "loading") {
        message.style.color = "#fbbf24";
    } else {
        message.style.color = "#4ade80";
    }
}
// Reset video information
function resetVideoInfo() {
    resultTitle.textContent = "-";
    resultAuthor.textContent = "-";
    resultThumbnail.src = "";
    resultThumbnail.hidden = true;
}
// Check direct MP4 URL
function checkDirectMp4Url(urlValue) {
    try {
        const url = new URL(urlValue);

        const isAllowedSource =
            url.protocol === "https:" &&
            url.hostname === "samplelib.com" &&
            url.pathname === "/lib/preview/mp4/sample-5s.mp4";

        downloadBtn.disabled = !isAllowedSource;

        return isAllowedSource;

    } catch {
        downloadBtn.disabled = true;
        return false;
    }
}
// Check the test MP4 link
videoUrl.addEventListener("change", function () {
    checkDirectMp4Url(videoUrl.value.trim());
});
// Analyze video
analyzeBtn.addEventListener("click", async function () {
    const urlValue = videoUrl.value.trim();

    videoResult.hidden = true;
    resetVideoInfo();

    if (!urlValue) {
        showMessage("Please enter a video URL.", "error");
        return;
    }
    // Handle authorized direct MP4 test link
if (checkDirectMp4Url(urlValue)) {
    const mp4Url = new URL(urlValue);

    resultPlatform.textContent = "Direct MP4";
    resultUrl.href = mp4Url.href;
    resultUrl.textContent = "Open video";
    resultStatus.textContent = "Direct MP4 link recognized";
    resultTitle.textContent = "MP4 Test Video";
    resultAuthor.textContent = "Samplelib";

    downloadBtn.disabled = false;

    downloadBtn.onclick = function () {
        window.open(mp4Url.href, "_blank");
    };

    videoResult.hidden = false;

    showMessage("MP4 test video is ready!", "success");
    return;
}

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";

    try {
        // Step 1: Analyze URL
        const response = await fetch(
            "https://video-downloader-hub.vercel.app/api/analyze",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    videoUrl: urlValue
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Analysis failed.");
        }

        resultPlatform.textContent = data.platform;
        resultUrl.href = data.videoUrl;
        resultUrl.textContent = "Open video ↗️";
        resultStatus.textContent = data.status;

        videoResult.hidden = false;

        // Step 2: Get YouTube metadata
        if (data.platform === "YouTube") {
            showMessage("Getting video information...", "loading");

            const metadataResponse = await fetch(
`https://video-downloader-hub.vercel.app/api/metadata?url=${encodeURIComponent(data.videoUrl)}`            );

            const metadata = await metadataResponse.json();

            if (!metadataResponse.ok) {
                throw new Error(
                    metadata.message || "Could not retrieve video information."
                );
            }

            resultTitle.textContent = metadata.title;
            resultAuthor.textContent = metadata.author;

            resultThumbnail.src = metadata.thumbnail;
            resultThumbnail.hidden = false;

            resultStatus.textContent = "Information retrieved successfully";
        }

        showMessage(
            data.platform === "YouTube"
                ? "YouTube video information retrieved successfully!"
                : `${data.platform} link recognized successfully!`,
            "success"
        );

    } catch (error) {
        videoResult.hidden = true;
        showMessage(error.message, "error");

    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Analyze Video →";
    }
});

// Hide result when URL changes
videoUrl.addEventListener("input", function () {
    videoResult.hidden = true;
    downloadBtn.disabled = true;
downloadBtn.onclick = null;
    resetVideoInfo();

    message.textContent = "Supports authorized video sources.";
    message.style.color = "#64748b";
});

// Analyze when pressing Enter
videoUrl.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        analyzeBtn.click();
    }
});