// ===== Theme handling =====
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const root = document.documentElement;

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-pressed", theme === "dark");
  localStorage.setItem("theme", theme);
}

(function initTheme() {
  const saved = localStorage.getItem("theme");
  if (saved) {
    applyTheme(saved);
  } else {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    applyTheme(prefersDark ? "dark" : "light");
  }
})();

themeToggle.addEventListener("click", () => {
  const current = root.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// ===== Constants =====
const ZODIAC_SIGNS = [
  { sign: "Capricorn", start: [12, 22], end: [1, 19] },
  { sign: "Aquarius", start: [1, 20], end: [2, 18] },
  { sign: "Pisces", start: [2, 19], end: [3, 20] },
  { sign: "Aries", start: [3, 21], end: [4, 19] },
  { sign: "Taurus", start: [4, 20], end: [5, 20] },
  { sign: "Gemini", start: [5, 21], end: [6, 20] },
  { sign: "Cancer", start: [6, 21], end: [7, 22] },
  { sign: "Leo", start: [7, 23], end: [8, 22] },
  { sign: "Virgo", start: [8, 23], end: [9, 22] },
  { sign: "Libra", start: [9, 23], end: [10, 22] },
  { sign: "Scorpio", start: [10, 23], end: [11, 21] },
  { sign: "Sagittarius", start: [11, 22], end: [12, 21] },
];

const BIRTHSTONES = [
  "Garnet",
  "Amethyst",
  "Aquamarine",
  "Diamond",
  "Emerald",
  "Pearl",
  "Ruby",
  "Peridot",
  "Sapphire",
  "Opal",
  "Topaz",
  "Turquoise",
];

const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function getZodiac(month, day) {
  for (const z of ZODIAC_SIGNS) {
    const [sm, sd] = z.start;
    const [em, ed] = z.end;
    if (sm === em) {
      if (month === sm && day >= sd && day <= ed) return z.sign;
    } else if (sm > em) {
      if ((month === sm && day >= sd) || (month === em && day <= ed))
        return z.sign;
    } else {
      if ((month === sm && day >= sd) || (month === em && day <= ed))
        return z.sign;
    }
  }
  return "-";
}

function getSeason(month) {
  if ([12, 1, 2].includes(month)) return "Winter";
  if ([3, 4, 5].includes(month)) return "Spring";
  if ([6, 7, 8].includes(month)) return "Summer";
  return "Autumn";
}

// ===== State =====
let birthDateTime = null;
let liveInterval = null;

// ===== Form elements =====
const ageForm = document.getElementById("ageForm");
const birthDateInput = document.getElementById("birthDate");
const birthTimeInput = document.getElementById("birthTime");
const birthDateError = document.getElementById("birthDateError");
const resultsCard = document.getElementById("resultsCard");
const resetBtn = document.getElementById("resetBtn");

// Prevent future dates in the picker
birthDateInput.max = new Date().toISOString().split("T")[0];

ageForm.addEventListener("submit", (e) => {
  e.preventDefault();
  birthDateError.textContent = "";

  if (!birthDateInput.value) {
    birthDateError.textContent = "Please select your date of birth.";
    return;
  }

  const timeVal = birthTimeInput.value || "00:00:00";
  const dt = new Date(`${birthDateInput.value}T${timeVal}`);

  if (isNaN(dt.getTime())) {
    birthDateError.textContent = "Please enter a valid date.";
    return;
  }
  if (dt.getTime() > Date.now()) {
    birthDateError.textContent = "Date of birth cannot be in the future.";
    return;
  }

  birthDateTime = dt;
  resultsCard.hidden = false;
  startLiveAge();
});

resetBtn.addEventListener("click", () => {
  ageForm.reset();
  birthDateError.textContent = "";
  resultsCard.hidden = true;
  if (liveInterval) clearInterval(liveInterval);
});

function calculateAgeParts(from, to) {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();
  let hours = to.getHours() - from.getHours();
  let minutes = to.getMinutes() - from.getMinutes();
  let seconds = to.getSeconds() - from.getSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes--;
  }
  if (minutes < 0) {
    minutes += 60;
    hours--;
  }
  if (hours < 0) {
    hours += 24;
    days--;
  }
  if (days < 0) {
    const prevMonth = new Date(to.getFullYear(), to.getMonth(), 0);
    days += prevMonth.getDate();
    months--;
  }
  if (months < 0) {
    months += 12;
    years--;
  }

  return { years, months, days, hours, minutes, seconds };
}

function startLiveAge() {
  if (liveInterval) clearInterval(liveInterval);
  updateLiveAge();
  liveInterval = setInterval(updateLiveAge, 1000);
}

function updateLiveAge() {
  const now = new Date();
  const parts = calculateAgeParts(birthDateTime, now);

  document.getElementById("ageYears").textContent = parts.years;
  document.getElementById("ageMonths").textContent = parts.months;
  document.getElementById("ageDays").textContent = parts.days;
  document.getElementById("ageHours").textContent = parts.hours;
  document.getElementById("ageMinutes").textContent = parts.minutes;
  document.getElementById("ageSeconds").textContent = parts.seconds;

  const diffMs = now - birthDateTime;
  const totalSeconds = Math.floor(diffMs / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = parts.years * 12 + parts.months;

  document.getElementById("totalMonths").textContent =
    totalMonths.toLocaleString();
  document.getElementById("totalWeeks").textContent =
    totalWeeks.toLocaleString();
  document.getElementById("totalDays").textContent = totalDays.toLocaleString();
  document.getElementById("totalHours").textContent =
    totalHours.toLocaleString();
  document.getElementById("totalMinutes").textContent =
    totalMinutes.toLocaleString();
  document.getElementById("totalSeconds").textContent =
    totalSeconds.toLocaleString();

  // Next birthday
  let nextBirthday = new Date(
    now.getFullYear(),
    birthDateTime.getMonth(),
    birthDateTime.getDate(),
  );
  if (nextBirthday < now)
    nextBirthday = new Date(
      now.getFullYear() + 1,
      birthDateTime.getMonth(),
      birthDateTime.getDate(),
    );
  const bdayParts = calculateAgeParts(now, nextBirthday);

  const celebration = document.getElementById("birthdayCelebration");
  const countdownEl = document.getElementById("birthdayCountdown");
  const isBirthdayToday =
    now.getMonth() === birthDateTime.getMonth() &&
    now.getDate() === birthDateTime.getDate();

  celebration.hidden = !isBirthdayToday;
  countdownEl.textContent = isBirthdayToday
    ? "Today is your birthday!"
    : `${bdayParts.months} months and ${bdayParts.days} days to go`;

  // Zodiac
  const month = birthDateTime.getMonth() + 1;
  document.getElementById("zodiacSign").textContent = getZodiac(
    month,
    birthDateTime.getDate(),
  );
  document.getElementById("birthstone").textContent = BIRTHSTONES[month - 1];
  document.getElementById("birthSeason").textContent = getSeason(month);
  document.getElementById("dayOfWeek").textContent =
    DAYS_OF_WEEK[birthDateTime.getDay()];
}

// ===== Age Difference Calculator =====
const diffForm = document.getElementById("diffForm");
const diffResult = document.getElementById("diffResult");
const diffError = document.getElementById("diffError");

diffForm.addEventListener("submit", (e) => {
  e.preventDefault();
  diffError.textContent = "";
  const a = new Date(document.getElementById("dateA").value);
  const b = new Date(document.getElementById("dateB").value);

  if (isNaN(a.getTime()) || isNaN(b.getTime())) {
    diffError.textContent = "Please enter two valid dates.";
    diffResult.hidden = true;
    return;
  }

  const early = a < b ? a : b;
  const later = a < b ? b : a;
  const parts = calculateAgeParts(early, later);

  diffResult.hidden = false;
  diffResult.textContent = `Difference: ${parts.years} years, ${parts.months} months, ${parts.days} days`;
});

// ===== Buttons: Copy / Print / Share / PDF =====
function buildResultsText() {
  return (
    `Age: ${document.getElementById("ageYears").textContent}y ` +
    `${document.getElementById("ageMonths").textContent}m ` +
    `${document.getElementById("ageDays").textContent}d ` +
    `${document.getElementById("ageHours").textContent}h ` +
    `${document.getElementById("ageMinutes").textContent}min ` +
    `${document.getElementById("ageSeconds").textContent}s\n` +
    `Zodiac: ${document.getElementById("zodiacSign").textContent}, ` +
    `Birthstone: ${document.getElementById("birthstone").textContent}, ` +
    `Season: ${document.getElementById("birthSeason").textContent}, ` +
    `Born on a ${document.getElementById("dayOfWeek").textContent}\n` +
    `Next birthday: ${document.getElementById("birthdayCountdown").textContent}`
  );
}

document.getElementById("copyBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(buildResultsText());
    alert("Results copied to clipboard!");
  } catch {
    alert("Could not copy automatically. Please select and copy manually.");
  }
});

document
  .getElementById("printBtn")
  .addEventListener("click", () => window.print());
document
  .getElementById("pdfBtn")
  .addEventListener("click", () => window.print()); // browser "Save as PDF" in print dialog

document.getElementById("shareBtn").addEventListener("click", async () => {
  const text = buildResultsText();
  if (navigator.share) {
    try {
      await navigator.share({ title: "My Age", text });
    } catch {}
  } else {
    try {
      await navigator.clipboard.writeText(text);
      alert("Sharing not supported on this browser. Results copied instead.");
    } catch {
      alert(text);
    }
  }
});

// ===== Footer year =====
document.getElementById("year").textContent = new Date().getFullYear();
