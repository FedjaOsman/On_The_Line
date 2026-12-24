const chapters = Array.from(document.querySelectorAll(".chapter"));
const detailTitle = document.getElementById("chapter-detail-title");
const detailCopy = document.getElementById("chapter-detail-copy");

for (const chapter of chapters) {
  chapter.addEventListener("click", () => {
    for (const item of chapters) {
      const isActive = item === chapter;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    }
    detailTitle.textContent = chapter.dataset.title;
    detailCopy.textContent = chapter.dataset.copy;
  });
}

document.getElementById("year").textContent = new Date().getFullYear();

const local360Video = document.getElementById("local-360-source");
const local360PlayButton = document.getElementById("local-360-play");
const local360AudioButton = document.getElementById("local-360-audio");
const local360FullscreenButton = document.getElementById("local-360-fullscreen");
const local360Seek = document.getElementById("local-360-seek");
const local360Time = document.getElementById("local-360-time");
const local360Status = document.getElementById("local-360-status");
const local360Player = document.querySelector(".local-360-embed");

if (local360Video && local360PlayButton && local360AudioButton && local360FullscreenButton &&
    local360Seek && local360Time && local360Status && local360Player) {
  let isSeeking = false;

  function formatVideoTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const totalSeconds = Math.floor(seconds);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const remainder = String(totalSeconds % 60).padStart(2, "0");
    return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${remainder}` : `${minutes}:${remainder}`;
  }

  function updateTimeline() {
    const duration = local360Video.duration;
    const hasDuration = Number.isFinite(duration) && duration > 0;
    local360Seek.disabled = !hasDuration;
    local360Seek.max = hasDuration ? String(duration) : "0";
    if (!isSeeking) local360Seek.value = String(local360Video.currentTime || 0);
    const elapsed = isSeeking ? Number(local360Seek.value) : local360Video.currentTime;
    const elapsedText = formatVideoTime(elapsed);
    const durationText = formatVideoTime(duration);
    local360Time.textContent = `${elapsedText} / ${durationText}`;
    local360Seek.setAttribute("aria-valuetext", `${elapsedText} of ${durationText}`);
  }

  function updatePlaybackButton() {
    const isPlaying = !local360Video.paused && !local360Video.ended;
    local360Player.classList.toggle("is-playing", isPlaying);
    const label = isPlaying ? "Pause video" : local360Video.ended ? "Replay video" : "Play video";
    local360PlayButton.setAttribute("aria-label", label);
    local360PlayButton.title = label;
  }

  local360PlayButton.addEventListener("click", async () => {
    if (local360Video.paused) {
      try {
        if (local360Video.ended) local360Video.currentTime = 0;
        await local360Video.play();
      } catch {
        local360Status.textContent = "VIDEO COULD NOT START. CHECK THE LOCAL MP4 FILE.";
      }
    } else {
      local360Video.pause();
    }
  });

  local360Video.addEventListener("play", () => {
    updatePlaybackButton();
    local360Status.textContent = "DRAG TO LOOK AROUND";
  });
  local360Video.addEventListener("pause", updatePlaybackButton);
  local360Video.addEventListener("ended", updatePlaybackButton);
  local360Video.addEventListener("loadedmetadata", updateTimeline);
  local360Video.addEventListener("durationchange", updateTimeline);
  local360Video.addEventListener("timeupdate", updateTimeline);
  local360Video.addEventListener("seeked", updateTimeline);

  local360Video.addEventListener("error", () => {
    local360Status.textContent = "VIDEO FILE COULD NOT BE LOADED.";
  });

  local360AudioButton.addEventListener("click", () => {
    local360Video.muted = !local360Video.muted;
  });

  function updateAudioButton() {
    local360AudioButton.textContent = local360Video.muted ? "UNMUTE" : "MUTE";
    local360AudioButton.setAttribute("aria-label", local360Video.muted ? "Unmute audio" : "Mute audio");
  }
  local360Video.addEventListener("volumechange", updateAudioButton);

  local360Seek.addEventListener("pointerdown", () => { isSeeking = true; });
  local360Seek.addEventListener("input", () => {
    if (!Number.isFinite(local360Video.duration)) return;
    local360Video.currentTime = Number(local360Seek.value);
    updateTimeline();
  });
  function finishSeeking() {
    isSeeking = false;
    updateTimeline();
  }
  local360Seek.addEventListener("change", finishSeeking);
  local360Seek.addEventListener("blur", finishSeeking);
  local360Seek.addEventListener("pointercancel", finishSeeking);
  window.addEventListener("pointerup", finishSeeking);

  const requestFullscreen = local360Player.requestFullscreen || local360Player.webkitRequestFullscreen;
  const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen;
  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement;
  }
  function updateFullscreen() {
    const isFullscreen = fullscreenElement() === local360Player;
    local360Player.classList.toggle("is-fullscreen", isFullscreen);
    const label = isFullscreen ? "Exit fullscreen" : "Enter fullscreen";
    local360FullscreenButton.setAttribute("aria-label", label);
    local360FullscreenButton.title = label;
    const scene = local360Player.querySelector("a-scene");
    requestAnimationFrame(() => {
      if (typeof scene?.resize === "function") scene.resize();
    });
  }
  if (!requestFullscreen || !exitFullscreen) {
    local360FullscreenButton.disabled = true;
    local360FullscreenButton.title = "Fullscreen is unavailable in this browser";
  } else {
    local360FullscreenButton.addEventListener("click", async () => {
      try {
        if (fullscreenElement() === local360Player) {
          await exitFullscreen.call(document);
        } else {
          await requestFullscreen.call(local360Player);
        }
      } catch {
        local360Status.textContent = "FULLSCREEN COULD NOT BE OPENED.";
      }
    });
  }
  document.addEventListener("fullscreenchange", updateFullscreen);
  document.addEventListener("webkitfullscreenchange", updateFullscreen);
  updateTimeline();
  updatePlaybackButton();
  updateAudioButton();
}
