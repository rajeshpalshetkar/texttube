const TRANSCRIPT_API = "PASTE_YOUR_CLOUDFLARE_WORKER_URL_HERE";
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

let activeResult = "summary";
let currentResultText = "";
let liveTranscript = "";

const sample = {
  summary: "<p>This is a sample preview to demonstrate how textTube results will appear. AI summaries will be enabled in a later release.</p><p><strong>What you will get:</strong> a clear overview in your selected language, with the main ideas organised for quick reading.</p>",
  transcript: "<p>Retrieve YouTube captions using the <strong>Get transcript</strong> button.</p>",
  keypoints: "<ul><li>Main ideas extracted from the video.</li><li>Important facts, steps and examples.</li><li>Questions to help review what you learned.</li></ul>"
};

function status(message, isError = false) {
  const element = $("#statusMessage");
  element.textContent = message;
  element.style.color = isError ? "#c24d58" : "#5968d8";
}

function videoId(value) {
  try {
    const url = new URL(value);
    if (url.hostname === "youtu.be" || url.hostname.endsWith(".youtu.be")) {
      return url.pathname.split("/").filter(Boolean)[0] || null;
    }
    if (url.hostname.includes("youtube.com")) {
      return url.searchParams.get("v") || url.pathname.split("/").filter(Boolean).pop() || null;
    }
  } catch (error) {}
  return null;
}

function render(type) {
  activeResult = type;
  $$(".result-tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.result === type);
  });

  if (type === "transcript" && liveTranscript) {
    $("#resultContent").innerHTML = '<pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;line-height:1.7"></pre>';
    $("#resultContent pre").textContent = liveTranscript;
  } else {
    $("#resultContent").innerHTML = sample[type];
  }
  currentResultText = $("#resultContent").innerText;
}

$$(".source-tab").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".source-tab").forEach((item) => item.classList.toggle("active", item === button));
    $("#linkPanel").classList.toggle("d-none", button.dataset.source !== "link");
    $("#uploadPanel").classList.toggle("d-none", button.dataset.source !== "upload");
    status("");
  });
});

$("#loadVideo").addEventListener("click", () => {
  const value = $("#videoUrl").value.trim();
  if (!value) {
    status("Please paste a video URL first.", true);
    return;
  }

  let url;
  try {
    url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error();
  } catch (error) {
    status("Please enter a valid http or https video URL.", true);
    return;
  }

  const id = videoId(value);
  const preview = $("#videoPreview");
  preview.classList.remove("d-none");

  if (id && /^[\w-]{11}$/.test(id)) {
    preview.innerHTML = '<strong>YouTube video detected</strong><iframe title="YouTube video preview" src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '" allowfullscreen loading="lazy"></iframe>';
  } else {
    preview.textContent = "Video link added. Transcript retrieval is currently available for supported YouTube videos only.";
  }
  status("Video link added to the workspace.");
});

$("#videoFile").addEventListener("change", (event) => {
  const file = event.target.files[0];
  $("#fileInfo").textContent = file
    ? "Selected: " + file.name + " · " + (file.size / 1024 / 1024).toFixed(1) + " MB. Upload processing is not enabled yet."
    : "";
});

$$(".result-tab").forEach((button) => {
  button.addEventListener("click", () => render(button.dataset.result));
});

$("#fetchTranscript").addEventListener("click", async () => {
  const value = $("#videoUrl").value.trim();
  const id = videoId(value);

  if (!id || !/^[\w-]{11}$/.test(id)) {
    status("Please add a valid YouTube video URL first.", true);
    return;
  }

  if (TRANSCRIPT_API.includes("PASTE_YOUR_CLOUDFLARE")) {
    status("One-time setup needed: deploy cloudflare-worker.js and add its URL in assets/js/app.js. See CLOUDFLARE_SETUP.md.", true);
    return;
  }

  const languageCodes = {
    English: "en", Hindi: "hi", Marathi: "mr", Bengali: "bn",
    Tamil: "ta", Telugu: "te", Gujarati: "gu", Kannada: "kn",
    Malayalam: "ml", Punjabi: "pa", Urdu: "ur", Odia: "or", Assamese: "as"
  };
  const language = languageCodes[$("#outputLanguage").value] || "en";
  const button = $("#fetchTranscript");

  button.disabled = true;
  button.textContent = "Getting transcript…";
  status("Contacting YouTube for available captions…");

  try {
    const baseUrl = TRANSCRIPT_API.replace(/\/$/, "");
    const endpoint = baseUrl + "/transcript?videoId=" + encodeURIComponent(id) + "&lang=" + encodeURIComponent(language);
    const response = await fetch(endpoint);
    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "Transcript could not be retrieved.");

    liveTranscript = data.transcript;
    $("#demoResults").classList.remove("d-none");
    $("#demoResults .result-kicker").textContent = "YOUTUBE CAPTIONS";
    $("#demoResults h3").textContent = "Video transcript";
    $("#demoResults .preview-badge").textContent = (data.languageName || data.language) + " · " + data.lineCount + " lines";
    render("transcript");
    status("Transcript retrieved successfully.");
    $("#demoResults").scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (error) {
    status(error.message || "Transcript retrieval failed.", true);
  } finally {
    button.disabled = false;
    button.textContent = "Get transcript";
  }
});

$("#generateBtn").addEventListener("click", () => {
  if (!$("#videoUrl").value.trim() && !$("#videoFile").files[0]) {
    status("Add a video link or select a media file to continue.", true);
    return;
  }
  $("#demoResults").classList.remove("d-none");
  $("#demoResults .result-kicker").textContent = "PREVIEW MODE";
  $("#demoResults h3").textContent = "Your workspace preview";
  $("#demoResults .preview-badge").textContent = "Sample content";
  render("summary");
  status("This is a sample preview. AI summary generation is not connected yet.");
  $("#demoResults").scrollIntoView({ behavior: "smooth", block: "nearest" });
});

$("#copyResult").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(currentResultText);
    status("Text copied.");
  } catch (error) {
    status("Clipboard access is unavailable in this browser.", true);
  }
});

$("#downloadTxt").addEventListener("click", () => {
  const blob = new Blob(["textTube — " + activeResult.toUpperCase() + "\n\n" + currentResultText], {
    type: "text/plain;charset=utf-8"
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "texttube-" + activeResult + ".txt";
  link.click();
  URL.revokeObjectURL(link.href);
});

$("#year").textContent = new Date().getFullYear();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  });
}
