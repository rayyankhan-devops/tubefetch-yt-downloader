const urlForm = document.getElementById("url-form");
const urlInput = document.getElementById("youtube-url");
const pasteBtn = document.getElementById("paste-btn");
const sampleBtn = document.getElementById("sample-btn");
const resultCard = document.getElementById("result-card");
const videoThumb = document.getElementById("video-thumb");
const videoTitle = document.getElementById("video-title");
const videoAuthor = document.getElementById("video-author");
const videoIdLabel = document.getElementById("video-id-label");
const downloadThumbBtn = document.getElementById("download-thumb-btn");
const formatGrid = document.getElementById("format-grid");
const downloadBtn = document.getElementById("download-btn");
const progressWrap = document.getElementById("progress-wrap");
const progressLabel = document.getElementById("progress-label");
const progressPercent = document.getElementById("progress-percent");
const progressFill = document.getElementById("progress-fill");
const apiEndpointInput = document.getElementById("api-endpoint");
const statusToast = document.getElementById("status-toast");

let currentVideoId = null;
let selectedFormat = "1080p MP4";
let activeTimer = null;

function extractVideoId(input) {
  if (!input) return null;
  const trimmed = input.trim();

  // Accept raw 11-character ID directly if pasted
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1).split("/")[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
      const vParam = parsed.searchParams.get("v");
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      if (["shorts", "embed", "live"].includes(parts[0]) && /^[a-zA-Z0-9_-]{11}$/.test(parts[1])) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

function showToast(message, isError = false) {
  statusToast.textContent = message;
  statusToast.classList.remove("hidden", "error");
  if (isError) {
    statusToast.classList.add("error");
  }
}

function hideToast() {
  statusToast.classList.add("hidden");
}

function resetProgress() {
  if (activeTimer) {
    clearInterval(activeTimer);
    activeTimer = null;
  }
  progressWrap.classList.add("hidden");
  progressFill.style.width = "0%";
  progressPercent.textContent = "0%";
  progressLabel.textContent = "Preparing...";
  downloadBtn.disabled = false;
}

async function fetchVideoMetadata(videoId) {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  videoTitle.textContent = "Loading video details...";
  videoAuthor.textContent = "Channel: Fetching...";

  try {
    const response = await fetch(
      `https://noembed.com/embed?url=${encodeURIComponent(watchUrl)}`
    );
    if (!response.ok) throw new Error("Metadata lookup failed");
    const data = await response.json();

    videoTitle.textContent = data.title || `YouTube Video (${videoId})`;
    videoAuthor.textContent = `Channel: ${data.author_name || "YouTube Creator"}`;
  } catch {
    videoTitle.textContent = `YouTube Video (${videoId})`;
    videoAuthor.textContent = "Channel: Unavailable (offline or restricted)";
  }
}

function loadVideo(urlValue) {
  hideToast();
  resetProgress();

  const videoId = extractVideoId(urlValue);
  if (!videoId) {
    resultCard.classList.add("hidden");
    showToast("Please enter a valid YouTube video or Shorts URL.", true);
    return;
  }

  currentVideoId = videoId;
  const maxResThumb = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
  const hqThumb = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  videoThumb.onerror = () => {
    videoThumb.onerror = null;
    videoThumb.src = hqThumb;
  };
  videoThumb.src = maxResThumb;

  videoIdLabel.textContent = `Video ID: ${videoId}`;
  resultCard.classList.remove("hidden");

  fetchVideoMetadata(videoId);
}

urlForm.addEventListener("submit", (event) => {
  event.preventDefault();
  loadVideo(urlInput.value);
});

pasteBtn.addEventListener("click", async () => {
  try {
    const text = await navigator.clipboard.readText();
    urlInput.value = text;
    loadVideo(text);
  } catch {
    showToast("Clipboard access was blocked. Paste manually with Ctrl+V / Cmd+V.", true);
  }
});

sampleBtn.addEventListener("click", () => {
  const sampleUrl = "https://www.youtube.com/watch?v=aqz-KE-bpKQ";
  urlInput.value = sampleUrl;
  loadVideo(sampleUrl);
});

formatGrid.addEventListener("click", (event) => {
  const pill = event.target.closest(".format-pill");
  if (!pill) return;

  document.querySelectorAll(".format-pill").forEach((el) => el.classList.remove("active"));
  pill.classList.add("active");
  selectedFormat = pill.dataset.format;
  downloadBtn.textContent = `Download ${selectedFormat}`;
});

downloadThumbBtn.addEventListener("click", async () => {
  if (!currentVideoId) return;
  const thumbUrl = videoThumb.src;

  try {
    const response = await fetch(thumbUrl);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `${currentVideoId}-thumbnail.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
    showToast("Thumbnail downloaded.");
  } catch {
    window.open(thumbUrl, "_blank", "noopener,noreferrer");
  }
});

downloadBtn.addEventListener("click", async () => {
  if (!currentVideoId) return;
  hideToast();
  resetProgress();

  const customApi = apiEndpointInput.value.trim();

  if (customApi) {
    downloadBtn.disabled = true;
    progressWrap.classList.remove("hidden");
    progressLabel.textContent = `Requesting ${selectedFormat} from backend...`;
    progressFill.style.width = "40%";
    progressPercent.textContent = "40%";

    try {
      const res = await fetch(customApi, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId: currentVideoId,
          url: `https://www.youtube.com/watch?v=${currentVideoId}`,
          format: selectedFormat,
        }),
      });

      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();

      progressFill.style.width = "100%";
      progressPercent.textContent = "100%";
      progressLabel.textContent = "Ready!";

      if (data.downloadUrl) {
        window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
        showToast("Download started from your backend API.");
      } else {
        showToast("Backend responded successfully, but no downloadUrl was returned.", true);
      }
    } catch (err) {
      resetProgress();
      showToast(`Backend error: ${err.message}`, true);
    } finally {
      downloadBtn.disabled = false;
    }
    return;
  }

  // Static Demo Mode (for GitHub Pages frontend demonstration)
  downloadBtn.disabled = true;
  progressWrap.classList.remove("hidden");
  let progress = 0;

  activeTimer = setInterval(() => {
    progress += 20;
    progressFill.style.width = `${progress}%`;
    progressPercent.textContent = `${progress}%`;

    if (progress < 60) {
      progressLabel.textContent = `Preparing ${selectedFormat} (Demo Mode)...`;
    } else if (progress < 100) {
      progressLabel.textContent = "Finalizing demo check...";
    } else {
      clearInterval(activeTimer);
      activeTimer = null;
      progressLabel.textContent = "Demo Complete";
      downloadBtn.disabled = false;
      showToast(
        `UI Demo complete for ${selectedFormat}. GitHub Pages hosts static files only — add a backend API URL above to fetch real streams.`
      );
    }
  }, 220);
});
