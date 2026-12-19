// ===== 1. Light / dark theme =====
const html = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');

function saveTheme(theme) {
  try {
    localStorage.setItem("theme", theme);
  } catch (error) {
    // The selected theme still works for this visit when storage is unavailable.
  }
}

function setTheme(theme) {
  const normalizedTheme = theme === "light" ? "light" : "dark";
  html.setAttribute("data-theme", normalizedTheme);
  saveTheme(normalizedTheme);
  themeBtn.setAttribute("aria-pressed", normalizedTheme === "light");
  themeBtn.setAttribute("aria-label", normalizedTheme === "light" ? "Switch to dark theme" : "Switch to light theme");
  themeColor?.setAttribute("content", normalizedTheme === "light" ? "#F4F1EA" : "#0E1A24");
}

// Use the saved theme, or follow the computer's setting on a first visit.
let savedTheme;
try {
  savedTheme = localStorage.getItem("theme");
} catch (error) {
  // Storage can be disabled by browser privacy settings.
}
if (savedTheme !== "light" && savedTheme !== "dark") {
  savedTheme = window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
}
setTheme(savedTheme);

themeBtn.addEventListener("click", function () {
  const current = html.getAttribute("data-theme");
  setTheme(current === "dark" ? "light" : "dark");
});


// ===== 2. Drag the badge to make it swing =====
const badge = document.getElementById("badge-card");
let activePointerId = null;
let dragCentreX = 0;
let dragAngle = 0;

function setDragAngle(angle) {
  dragAngle = Math.max(-8, Math.min(8, angle));
  badge.style.setProperty("--drag-angle", dragAngle + "deg");
}

badge.addEventListener("pointerdown", function (event) {
  // Ignore buttons and links so clicking them never starts a drag.
  if (!event.isPrimary || event.button !== 0 || event.target.closest("button, a")) return;
  activePointerId = event.pointerId;
  const bounds = badge.getBoundingClientRect();
  dragCentreX = bounds.left + bounds.width / 2;
  badge.setPointerCapture(event.pointerId);
  badge.classList.add("is-dragging");
});

badge.addEventListener("pointermove", function (event) {
  if (event.pointerId !== activePointerId) return;
  setDragAngle((event.clientX - dragCentreX) / 10);
});

function stopDrag(event) {
  if (event.pointerId !== activePointerId) return;
  activePointerId = null;
  badge.classList.remove("is-dragging");
  setDragAngle(0);
}

badge.addEventListener("pointerup", stopDrag);
badge.addEventListener("pointercancel", stopDrag);
badge.addEventListener("lostpointercapture", stopDrag);

// Keyboard users can sway the badge with arrow keys and reset it with Home.
badge.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    setDragAngle(dragAngle + (event.key === "ArrowLeft" ? -2 : 2));
  } else if (event.key === "Home") {
    event.preventDefault();
    setDragAngle(0);
  }
});


// ===== 3. Flip the badge and keep only its visible side interactive =====
const flipButtons = document.querySelectorAll(".flip-btn");
const front = document.getElementById("badge-front");
const back = document.getElementById("badge-back");

flipButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const isFlipped = badge.classList.toggle("is-flipped");
    flipButtons.forEach(function (flipButton) {
      flipButton.setAttribute("aria-pressed", isFlipped);
    });
    front.inert = isFlipped;
    back.inert = !isFlipped;
  });
});


// ===== 4. Copy the email from the back of the badge =====
const copyBtn = document.getElementById("copy-email");
const copyStatus = document.getElementById("copy-status");
let copyMessageTimer;

copyBtn.addEventListener("click", async function () {
  const email = copyBtn.dataset.email;
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard access unavailable");
    await navigator.clipboard.writeText(email);
    copyStatus.textContent = "Copied!";
  } catch (error) {
    // Show the address if clipboard access is blocked or unavailable.
    copyStatus.textContent = `Clipboard unavailable. You can copy this address: ${email}`;
    return;
  }

  // Keep the success message visible for two seconds, then clear it.
  clearTimeout(copyMessageTimer);
  copyMessageTimer = setTimeout(function () {
    copyStatus.textContent = "";
  }, 2000);
});

