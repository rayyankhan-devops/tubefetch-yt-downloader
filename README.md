# TubeFetch — YouTube Video Downloader UI

## Quick Copy for GitHub Repo Setup

- **Suggested Repo Name:** `tubefetch-yt-downloader`
- **Short Repo Description:** `A modern, responsive YouTube Video Downloader frontend built with HTML, CSS, and Vanilla JavaScript, ready to deploy on GitHub Pages.`

---

## Project Description

**TubeFetch** is a lightweight, static YouTube Video Downloader web app built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript**. It is designed for fast, zero-build deployment on **GitHub Pages**.

Users can paste any YouTube video or Shorts URL (or load a sample video) to extract the video ID, preview the video thumbnail and title, download the thumbnail image, and choose a preferred output format (`1080p MP4`, `720p MP4`, `360p MP4`, or `MP3 Audio`).

> **Note on Static Hosting:** GitHub Pages serves static frontend files (`index.html`, `styles.css`, `script.js`) without a backend server. By default, clicking **Download** runs in **UI Demo Mode**. You can optionally connect your own backend download API endpoint inside the **Optional: Connect a Backend API URL** section.

---

## Features

- **URL & Shorts Support:** Parses standard `youtube.com/watch?v=`, `youtu.be/`, `/shorts/`, `/embed/`, and `/live/` links (plus raw 11-character video IDs).
- **Live Video Preview:** Displays the video thumbnail, title, channel name, and video ID.
- **Thumbnail Saver:** Download the video thumbnail directly as a `.jpg` file.
- **Format Selection:** Clean selector pills for `1080p MP4`, `720p MP4`, `360p MP4`, and `MP3 Audio`.
- **One-Click Paste & Sample Loader:** Quickly paste from clipboard or test with a sample video.
- **Optional Backend API Hook:** Expandable settings field to send `POST` requests to a custom backend endpoint.
- **Responsive Dark UI:** Mobile-friendly glassmorphic layout built without external frameworks.

---

## Project Structure

```text
├── index.html   # Page markup and UI structure
├── styles.css   # Responsive dark-mode styling
├── script.js    # URL parsing, metadata lookup, and UI interactions
└── README.md    # Project info and GitHub setup details
```

---

## Deploying to GitHub Pages

1. Push this folder to a public GitHub repository (`main` branch).
2. Go to **Settings → Pages** in your repository.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select **`main`** and **`/ (root)`**, then click **Save**.
5. Open your live site at `https://<your-username>.github.io/<repo-name>/`.
