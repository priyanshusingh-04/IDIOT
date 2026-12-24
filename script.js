import birthdayWishes from "./wishes.js";

/*
  Kidooo Birthday Website
  -----------------------
  The password is a front-end gate for a personal gift, not secure authentication.
  Anyone who can inspect the published source can find the password.
*/
const VALID_PASSWORDS = new Set(["kidooo", "Kidooo"]);

const loginScreen = document.getElementById("loginScreen");
const appScreen = document.getElementById("appScreen");
const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("passwordInput");
const passwordError = document.getElementById("passwordError");
const togglePassword = document.getElementById("togglePassword");
const backgroundAudio = document.getElementById("backgroundAudio");
const musicToggle = document.getElementById("musicToggle");
const musicToggleLabel = document.getElementById("musicToggleLabel");
const flowNavLinks = [...document.querySelectorAll(".flow-nav a")];

// Background music: start on the successful password gesture, then let her pause/resume it.
backgroundAudio.volume = 0.42;

function updateMusicControl() {
  const isPlaying = !backgroundAudio.paused;
  musicToggle.classList.toggle("is-playing", isPlaying);
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
  musicToggle.setAttribute("title", isPlaying ? "Pause background music" : "Play background music");
  musicToggleLabel.textContent = isPlaying ? "Music on" : "Music off";
}

async function playBackgroundMusic() {
  try {
    // This is called directly from a user interaction so browser autoplay rules are respected.
    await backgroundAudio.play();
    updateMusicControl();
  } catch (error) {
    updateMusicControl();
    musicToggleLabel.textContent = "Tap to play";
  }
}

musicToggle.addEventListener("click", () => {
  if (backgroundAudio.paused) {
    playBackgroundMusic();
  } else {
    backgroundAudio.pause();
    updateMusicControl();
  }
});

backgroundAudio.addEventListener("play", updateMusicControl);
backgroundAudio.addEventListener("pause", updateMusicControl);


// Theme switch: warm light mode is the default, with the original dark palette available.
const themeButtons = [document.getElementById("loginThemeToggle"), document.getElementById("themeToggle")].filter(Boolean);
const themeMeta = document.querySelector('meta[name="theme-color"]');
const savedTheme = (() => {
  try { return window.localStorage.getItem("kidooo-site-theme") || document.documentElement.dataset.theme || "light"; }
  catch { return document.documentElement.dataset.theme || "light"; }
})();

// Petals are generated in two layers: one for the entrance and one inside the unlocked
// experience, above its background but below all page content and modal dialogs.
const petalLayers = [
  { element: document.getElementById("fallingPetals"), count: window.matchMedia("(max-width: 700px)").matches ? 14 : 24, seed: 0 },
  { element: document.getElementById("appFallingPetals"), count: window.matchMedia("(max-width: 700px)").matches ? 18 : 30, seed: 7 }
].filter((layer) => layer.element);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function renderPetalLayer(layer, theme) {
  const { element, count, seed } = layer;
  element.replaceChildren();
  if (reducedMotion) return;
  const darkColours = ["#a65360", "#bd777e", "#c5a27f", "#927b9a", "#c59a65", "#e5cdb5"];
  const lightColours = ["#b45f70", "#c97983", "#a98aa9", "#bd986d", "#be8669", "#d7b99d"];
  const petalColours = theme === "light" ? lightColours : darkColours;
  for (let index = 0; index < count; index += 1) {
    const petal = document.createElement("span");
    const n = index + seed;
    const duration = 15 + ((n * 7) % 11);
    const delay = -((n * 3.7) % duration);
    const drift = ((n % 2 === 0) ? 1 : -1) * (7 + ((n * 11) % 19));
    const size = 12 + ((n * 5) % 10);
    petal.className = "falling-petal";
    petal.style.left = `${(n * 37 + 9) % 100}%`;
    petal.style.width = `${size}px`;
    petal.style.height = `${Math.round(size * 1.48)}px`;
    petal.style.setProperty("--petal-colour", petalColours[n % petalColours.length]);
    petal.style.setProperty("--petal-duration", `${duration}s`);
    petal.style.setProperty("--petal-delay", `${delay}s`);
    petal.style.setProperty("--petal-drift", `${drift}vw`);
    petal.style.setProperty("--petal-mid-drift", `${drift * 0.52}vw`);
    petal.style.setProperty("--petal-late-drift", `${drift * 0.82}vw`);
    petal.style.setProperty("--petal-sway", `${drift * 0.42}vw`);
    petal.style.setProperty("--petal-rotation", `${180 + ((n * 83) % 420)}deg`);
    petal.style.setProperty("--petal-opacity", theme === "light" ? `${0.52 + ((n % 4) * 0.04)}` : `${0.38 + ((n % 4) * 0.04)}`);
    element.append(petal);
  }
}

function setTheme(theme, persist = true) {
  const activeTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = activeTheme;
  const nextTheme = activeTheme === "light" ? "dark" : "light";
  themeButtons.forEach((button) => {
    button.querySelector("span").textContent = activeTheme === "light" ? "Light" : "Dark";
    button.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
    button.setAttribute("title", `Switch to ${nextTheme} mode`);
    button.setAttribute("aria-pressed", String(activeTheme === "light"));
  });
  if (themeMeta) themeMeta.content = activeTheme === "light" ? "#f5efe6" : "#0b0b0a";
  petalLayers.forEach((layer) => renderPetalLayer(layer, activeTheme));
  if (persist) {
    try { window.localStorage.setItem("kidooo-site-theme", activeTheme); } catch { /* private browsing */ }
  }
}

themeButtons.forEach((button) => button.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
}));
setTheme(savedTheme, false);

// Password entrance
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const enteredPassword = passwordInput.value.trim();

  if (!VALID_PASSWORDS.has(enteredPassword)) {
    passwordError.textContent = "That doesn't seem to be the one. Try again.";
    passwordInput.setAttribute("aria-invalid", "true");
    passwordInput.focus();
    return;
  }

  passwordError.textContent = "";
  passwordInput.removeAttribute("aria-invalid");
  playBackgroundMusic();
  loginScreen.classList.add("is-leaving");
  window.setTimeout(() => {
    loginScreen.hidden = true;
    appScreen.hidden = false;
    document.body.classList.add("site-unlocked");
    const appPetalLayer = petalLayers.find((layer) => layer.element.id === "appFallingPetals");
    if (appPetalLayer) renderPetalLayer(appPetalLayer, document.documentElement.dataset.theme || "light");
    window.scrollTo({ top: 0, behavior: "auto" });
    appScreen.querySelector(".flow-nav a")?.focus({ preventScroll: true });
  }, 420);
});

togglePassword.addEventListener("click", () => {
  const shouldShow = passwordInput.type === "password";
  passwordInput.type = shouldShow ? "text" : "password";
  togglePassword.setAttribute("aria-label", shouldShow ? "Hide password" : "Show password");
  togglePassword.setAttribute("title", shouldShow ? "Hide password" : "Show password");
});

// Single-page birthday flow: navigation links scroll to each section.
flowNavLinks.forEach((link) => {
  link.addEventListener("click", () => {
    flowNavLinks.forEach((item) => item.classList.toggle("is-active", item === link));
  });
});

const flowSections = ["playCorner", "wishMachine", "yourInbox"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    flowNavLinks.forEach((link) => {
      link.classList.toggle("is-active", link.hash === `#${visible.target.id}`);
    });
  }, { rootMargin: "-24% 0px -58% 0px", threshold: [0, .2, .5] });
  flowSections.forEach((section) => sectionObserver.observe(section));
}

// Four-leaf clover interaction — each leaf is an independent SVG hit area.
const cloverLeaves = [...document.querySelectorAll(".clover-hotspot")];
const cloverColorLayers = [...document.querySelectorAll(".clover-leaf-color")];
const progressDots = [...document.querySelectorAll("#cloverProgress span")];
const cloverProgress = document.getElementById("cloverProgress");
const cloverCount = document.getElementById("cloverCount");
const cloverInstruction = document.getElementById("cloverInstruction");
const cloverInteraction = document.getElementById("cloverInteraction");
const cloverComplete = document.getElementById("cloverComplete");
const resetCloverButton = document.getElementById("resetClover");
const confettiField = document.getElementById("confettiField");
const closeCelebrationButton = document.getElementById("closeCelebration");
const celebrationMakeWishButton = document.getElementById("celebrationMakeWish");
const celebrationBackButton = document.getElementById("celebrationBackButton");
const wishSentState = document.getElementById("wishSentState");
const wishCandleScene = document.querySelector(".wish-candle-scene");
let wishAnimationTimers = [];
let selectedLeaves = new Set();
let completionTimer = null;

function updateCloverProgress() {
  const count = selectedLeaves.size;
  progressDots.forEach((dot, index) => {
    dot.classList.toggle("is-filled", selectedLeaves.has(index));
  });
  cloverCount.textContent = `${count}/4`;
  cloverProgress.setAttribute("aria-label", `${count} of 4 leaves completed`);

  if (count === 0) {
    cloverInstruction.textContent = "A little birthday luck. Click each clover leaf and watch each leaf turn green.";
  } else if (count < 4) {
    cloverInstruction.textContent = `${count} of 4 wishes made. Keep going.`;
  } else {
    cloverInstruction.textContent = "All four wishes are yours.";
  }
}

function addConfetti() {
  confettiField.replaceChildren();
  const colours = ["#b18b54", "#7f9c68", "#c6b28f", "#8f5d57", "#d8cbb6", "#a98461"];
  for (let index = 0; index < 58; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--confetti", colours[index % colours.length]);
    piece.style.setProperty("--delay", `${Math.random() * 1.25}s`);
    piece.style.setProperty("--duration", `${4.4 + Math.random() * 2.8}s`);
    piece.style.setProperty("--rotation", `${Math.random() * 360}deg`);
    confettiField.append(piece);
  }
}

function clearWishAnimationTimers() {
  wishAnimationTimers.forEach((timer) => window.clearTimeout(timer));
  wishAnimationTimers = [];
}

function resetWishMoment() {
  clearWishAnimationTimers();
  wishCandleScene.classList.remove("is-blowing", "is-blown-out");
  celebrationMakeWishButton.disabled = false;
  celebrationMakeWishButton.hidden = false;
  wishSentState.hidden = true;
  wishSentState.classList.remove("is-shown");
}

function openCloverCelebration() {
  resetWishMoment();
  cloverComplete.hidden = false;
  document.body.classList.add("modal-open");
  addConfetti();
  cloverComplete.classList.remove("is-entering");
  void cloverComplete.offsetWidth;
  cloverComplete.classList.add("is-entering");
  celebrationMakeWishButton.focus({ preventScroll: true });
}

function closeCloverCelebration() {
  cloverComplete.hidden = true;
  cloverComplete.classList.remove("is-entering");
  document.body.classList.remove("modal-open");
  resetWishMoment();
  resetCloverButton.focus({ preventScroll: true });
}

closeCelebrationButton.addEventListener("click", closeCloverCelebration);
celebrationMakeWishButton.addEventListener("click", () => {
  if (celebrationMakeWishButton.disabled) return;
  celebrationMakeWishButton.disabled = true;
  wishCandleScene.classList.add("is-blowing");

  // The breeze leans the flame away first; the wick then darkens and a curl of smoke rises.
  wishAnimationTimers.push(window.setTimeout(() => {
    wishCandleScene.classList.remove("is-blowing");
    wishCandleScene.classList.add("is-blown-out");
  }, 480));

  wishAnimationTimers.push(window.setTimeout(() => {
    celebrationMakeWishButton.hidden = true;
    wishSentState.hidden = false;
    wishSentState.classList.remove("is-shown");
    void wishSentState.offsetWidth;
    wishSentState.classList.add("is-shown");
    celebrationBackButton.focus({ preventScroll: true });
  }, 1180));
});
celebrationBackButton.addEventListener("click", closeCloverCelebration);
cloverComplete.addEventListener("click", (event) => {
  if (event.target.classList.contains("celebration-backdrop")) closeCloverCelebration();
});

function selectLeaf(leaf) {
  const index = Number(leaf.dataset.leaf);
  if (selectedLeaves.has(index)) return;

  selectedLeaves.add(index);
  leaf.classList.add("is-filled");
  leaf.setAttribute("aria-pressed", "true");
  cloverColorLayers[index]?.classList.add("is-visible");
  updateCloverProgress();

  if (selectedLeaves.size === 4) {
    cloverInteraction.classList.add("is-blooming");
    resetCloverButton.hidden = false;
    if (completionTimer) window.clearTimeout(completionTimer);
    completionTimer = window.setTimeout(openCloverCelebration, 950);
  }
}

cloverLeaves.forEach((leaf) => {
  leaf.addEventListener("click", () => selectLeaf(leaf));
  leaf.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectLeaf(leaf);
    }
  });
});

resetCloverButton.addEventListener("click", () => {
  if (completionTimer) window.clearTimeout(completionTimer);
  completionTimer = null;
  resetWishMoment();
  selectedLeaves.clear();
  cloverLeaves.forEach((leaf) => {
    leaf.classList.remove("is-filled");
    leaf.setAttribute("aria-pressed", "false");
  });
  cloverColorLayers.forEach((layer) => layer.classList.remove("is-visible"));
  cloverInteraction.classList.remove("is-blooming");
  resetCloverButton.hidden = true;
  updateCloverProgress();
  cloverLeaves[0].focus({ preventScroll: true });
});

// Small, one-question trivia panel inspired by the reference flow.
const triviaOptions = [...document.querySelectorAll(".trivia-option")];
const triviaFeedback = document.getElementById("triviaFeedback");
const triviaReset = document.getElementById("triviaReset");

triviaOptions.forEach((option) => {
  option.addEventListener("click", () => {
    triviaOptions.forEach((item) => {
      item.disabled = true;
      item.classList.remove("is-correct", "is-wrong");
    });
    const correct = option.dataset.correct === "true";
    option.classList.add(correct ? "is-correct" : "is-wrong");
    triviaFeedback.textContent = correct
      ? "A whole day of daydreams, stories and ML — very Kidooo. ✦"
      : "That would be quite an adventure. Maybe choose another little escape?";
    triviaFeedback.classList.toggle("is-success", correct);
    triviaReset.hidden = false;
  });
});

triviaReset.addEventListener("click", () => {
  triviaOptions.forEach((item) => {
    item.disabled = false;
    item.classList.remove("is-correct", "is-wrong");
  });
  triviaFeedback.textContent = "Choose the answer that feels most like you.";
  triviaFeedback.classList.remove("is-success");
  triviaReset.hidden = true;
});

// 143 original wishes live in wishes.js. The shuffle bag prevents repeats until all are shown.
const wishText = document.getElementById("wishText");
const wishCount = document.getElementById("wishCount");
const wishCard = document.querySelector(".wish-card");
const shuffleWishButton = document.getElementById("shuffleWish");
let wishOrder = birthdayWishes.map((_, index) => index);
let wishPosition = 0;

function shuffleIndices(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Start with wish 1; every other wish is shown once before the deck is reshuffled.
wishOrder = [0, ...shuffleIndices(wishOrder.slice(1))];

function showWish(index, position) {
  wishCard.classList.add("is-changing");
  window.setTimeout(() => {
    wishText.textContent = birthdayWishes[index];
    if (wishCount) {
      wishCount.textContent = `WISH ${String(position + 1).padStart(2, "0")} / ${birthdayWishes.length}`;
    }
    wishCard.classList.remove("is-changing");
  }, 180);
}

shuffleWishButton.addEventListener("click", () => {
  wishPosition += 1;
  if (wishPosition >= wishOrder.length) {
    const lastIndex = wishOrder[wishOrder.length - 1];
    wishOrder = shuffleIndices(birthdayWishes.map((_, index) => index));
    if (wishOrder[0] === lastIndex) [wishOrder[0], wishOrder[1]] = [wishOrder[1], wishOrder[0]];
    wishPosition = 0;
  }
  showWish(wishOrder[wishPosition], wishPosition);
});

// Full letter, preserving the user's original Hinglish wording and paragraph order.
const letterParagraphs = [
  "Sach kahun toh samajh nahi aa raha ki shuruaat kahan se karun ya woh sab kaise likhun jo itne time se kehna chahta tha. Shayad kuch baatein keh deni chahiye, chahe woh kisi insaan se kahi jaane wali aakhri baatein hi kyun na hon.",
  "Main bas chahta hoon ki aap ye jaano ki main genuinely is rishte ko chahta tha. Sabse zyada, main chahta tha ki hum saath rahein, ki humara saath chal paaye. Main chahta tha ki aap ruk jaayein. Woh saari chhoti-chhoti cheezein jeena chahta tha jinki humne kabhi baat ki thi, un plans ko poora karna chahta tha jo humne banaye the, aur un sapno ko jeena chahta tha jo maine chup-chaap aapko apni zindagi mein soch kar dekhe the. Main aapke saath grow karna chahta tha, cheezein saath milkar samajhna chahta tha, aur zindagi ke achhe-bure har mod par aapke saath rehna chahta tha. Humare beech jo bhi tha, main uski dil se izzat karta tha, shayad jitna kabhi apne words mein express nahi kar paaya. Kaash aapko mera woh version de paata jo aapse aur behtar tareeke se pyaar karna jaanta.",
  "Un saare moments ke liye sorry, jab main apna best nahi de paaya, jab meri kamiyaan aapke liye cheezein mushkil bana gayi hongi, aur jab main samajh nahi paaya ki aapko mujhse kya chahiye tha. Mujhe pata hai ki sorry kehne se jo ho chuka hai woh badal nahi sakta, lekin main chahta hoon ki aap ye jaano ki mera irada kabhi aapko hurt karne ka nahi tha. Bahut si cheezein hain jo kaash main alag tareeke se handle karta, kuch baatein hain jo kaash pehle samajh paata, aur apne kuch aise versions hain jo kaash aap dekh paati.",
  "Thank you. Har cheez ke liye, genuinely. Un memories ke liye, hasi-mazaak ke liye, conversations ke liye, un chhoti-chhoti baaton ke liye jo shayad aapko yaad bhi na hon, aur un difficult lessons ke liye bhi. Aapne mujhe pyaar, patience, vulnerability aur khud apne baare mein aisi cheezein sikhayi jo shayad main kisi aur tareeke se kabhi nahi samajh paata. Aapne mujhe ek aisi khushi mehsoos karayi jiske liye main hamesha grateful rahunga. Bina kisi doubt ke, aap meri zindagi ka sabse khoobsurat chapter thae. Aapne mujhe samjhaya ki kisi se pyaar karna sirf uske saath hone ki aadat nahi, balki us insaan ko dil se chahna hota hai.",
  "Aur aapki absence ne, chahe jitni painful rahi ho, mujhe aaj ka insaan banane mein bahut bada role play kiya hai. Usne mujhe khud ko dekhne, apni un kamiyon ka saamna karne jinse main bhaag raha tha, grow up karne aur un cheezon ko samajhne par majboor kiya jinhe main pehle samajh hi nahi paaya.",
  "Ab shayad main sach mein samajh gaya hoon. Aapne clearly bata diya hai ki aap mujhe apni zindagi mein wapas nahi chahti hain, aur main aapke is decision ki respect karta hoon. Main aapse dobara sochne ke liye nahi kahunga, aapka decision badalne ki koshish nahi karunga, aur sirf isliye aapko rokne ki koshish nahi karunga kyunki mere andar ka ek hissa ab bhi chahta hai ki sab kuch alag hota. Ab itna toh samajh gaya hoon ki kisi se pyaar karne ka matlab ye nahi hota ki jab woh jaane ka faisla kar chuka ho, toh aap usse baar-baar rukne ke liye kahein. Sirf apni khushi aur apni selfish desire ke liye main ab aapko apne saath aur neeche nahi kheenchna chahta. Aapko aage badhne ka, khush rehne ka, zindagi explore karne ka aur woh sab banne ka poora haq hai jo aap banna chahti hain.",
  "Aur yakeen maaniye, agar mujhe sab kuch undo karne ka ek mauka milta, toh main bina ek second soche kar deta. Hazaar cheezein hain jo main badalna chahta, hazaar moments hain jinhe alag tareeke se handle karta. Lekin ab samajh aa gaya hai ki zindagi aise kaam nahi karti. Har baar second chance nahi milta, aur kabhi-kabhi jin logon ko hum zindagi bhar apne paas rakhna chahte hain, unke bina jeena seekhna padta hai. Shayad isi ko life kehte hain.",
  "Main dil se chahta hoon ki aapki aane wali zindagi bahut khoobsurat ho. Dua karta hoon ki aap jis bhi cheez ke liye mehnat karein, usmein aapko success mile. Zindagi aapke saath meherbaan rahe, aapko woh saari khushiyan milen jo aap deserve karti hain, aur aapko kabhi apni worth par doubt na karna pade. Main chahta hoon ki aap humare past ka weight apne saath lekar nahi, balki use peeche chhodkar aage badhein. Bahar jaayein, explore karein, memories banaayein, achhe logon se milein aur zindagi mein jo bhi khoobsurat cheezein aapka intezaar kar rahi hain, unhe enjoy karein. Aur please, apna, apni family ka aur young ones ka dhyaan rakhiyega. Baaki sab chase karte-karte unhe bhool mat jaiyega. Aur haan, kabhi-kabhi bina kisi reason ke aap sach mein bahut ziddi brat ban jaati hain, toh us par bhi thoda kaam kar lijiyega. Kuch cheezein shayad kabhi nahi badlengi.",
  "Ab mujhe woh karne dijiye jiska sapna maine kabhi dekha tha, aur aapko woh karye jo aap karna chahti hain. Main khud ko us insaan mein badalne ki koshish karta rahunga jo banne ka maine kabhi khud se vaada kiya tha, aur jo banne ke liye aapne kabhi mujhe kaha tha. Aapne apne liye jo bhi sapne dekhe hain, main pray karta hoon ki aap un sabko poora karein, aur un cheezon ko bhi paayein jinke baare mein aapne abhi socha tak nahi hai.",
  "Mujhe nahi pata future mein kya likha hai, aur main uske liye koi promises bhi nahi karna chahta. Shayad agar kismat ne kabhi mauka diya, toh hum kahin dobara mil jaayein. Shayad kabhi baithkar apni-apni zindagi ki stories share karein, apni bewakoofiyon par hasein ki kitne young aur silly hua karte the, aur ek-doosre ko waise hi tease karein jaise kabhi kiya karte the. Aur agar woh din kabhi nahi aaya, toh woh bhi theek hai.",
  "Main genuinely grateful hoon ki is zindagi mein humare raaste kabhi mile. Aur kuch nahi toh kam se kam mujhe aapko jaanne, aapse pyaar karne aur zindagi ka ek hissa aapke saath jeene ka mauka mila. Aap hamesha woh insaan rahengi jise maine kabhi apni poori zindagi mein chaha tha, bhale hi ab main samajh gaya hoon ki aap woh insaan nahi hain jise main apni zindagi mein rakh sakta hoon. Aur shayad ab waqt aa gaya hai ki main is baat ko samaj lu."
];

const letterEnding = {
  birthdayBefore: "Aur aakhir mein, aaj aapka birthday hai. ",
  birthdayStrong: "Happy Birthday, Kidooo!",
  birthdayAfter: " I hope aapka din bahut achha guzre. Enjoy kariyega, apne friends ke saath khoob masti kariyega, thoda zyada hasiyega, thoda aur smile kariyega aur dher saari beautiful memories banaaiyega. Aap deserve karti hain, aur usse bhi kahin zyada."
};

const letterContent = document.getElementById("letterContent");
letterContent.querySelector("h2")?.style.setProperty("--reveal-delay", "0.10s");
let letterRevealIndex = 1;
function appendLetterParagraph(text, className = "") {
  const paragraph = document.createElement("p");
  if (className) paragraph.className = className;
  paragraph.textContent = text;
  paragraph.style.setProperty("--reveal-delay", `${0.10 + letterRevealIndex * 0.075}s`);
  paragraph.dataset.revealIndex = String(letterRevealIndex++);
  letterContent.append(paragraph);
}

letterParagraphs.forEach((paragraph) => appendLetterParagraph(paragraph));
const birthdayParagraph = document.createElement("p");
birthdayParagraph.append(document.createTextNode(letterEnding.birthdayBefore));
const birthdayStrong = document.createElement("strong");
birthdayStrong.textContent = letterEnding.birthdayStrong;
birthdayParagraph.append(birthdayStrong, document.createTextNode(letterEnding.birthdayAfter));
birthdayParagraph.style.setProperty("--reveal-delay", `${0.10 + letterRevealIndex * 0.075}s`);
birthdayParagraph.dataset.revealIndex = String(letterRevealIndex++);
letterContent.append(birthdayParagraph);
appendLetterParagraph("MERI ZINDAGI KA HISSA BANNE KE LIYE THANK YOU.");
appendLetterParagraph("Apna khayal rakhiyega. Khush rahiyega. Grow karte rahiyega.");
appendLetterParagraph("Aur zindagi aapko jahan bhi le jaaye, umeed hai woh jagah aapke liye bahut khoobsurat ho.");
const signoff = document.createElement("p");
signoff.className = "letter-signoff";
signoff.append(document.createTextNode("WITH LOTS OF LOVE,"));
const sender = document.createElement("br");
signoff.append(sender);
const senderText = document.createElement("em");
senderText.textContent = "Hamesha aapki khushi ki dua karne wala.";
signoff.append(senderText);
signoff.style.setProperty("--reveal-delay", `${0.10 + letterRevealIndex * 0.075}s`);
signoff.dataset.revealIndex = String(letterRevealIndex++);
letterContent.append(signoff);

// Clean letter reveal: a single sealed envelope lifts away, then the parchment
// glides into place. Timers are token-guarded so closing/reopening never freezes the reader.
const envelope = document.getElementById("envelope");
const openLetterButtons = [envelope, document.getElementById("openLetter")].filter(Boolean);
const readerOverlay = document.getElementById("readerOverlay");
const closeReaderButton = document.getElementById("closeReader");
const readerWindow = readerOverlay.querySelector(".reader-window");
const letterOpeningStage = document.getElementById("letterOpeningStage");
const letterPaper = document.getElementById("letterPaper");
let openingInProgress = false;
let lastLetterTrigger = null;
let readerTimers = [];
let readerRun = 0;

function clearReaderTimers() {
  readerTimers.forEach((timer) => window.clearTimeout(timer));
  readerTimers = [];
}

function scheduleReaderStep(run, callback, delay) {
  const timer = window.setTimeout(() => {
    if (run !== readerRun || readerOverlay.hidden) return;
    callback();
  }, delay);
  readerTimers.push(timer);
  return timer;
}

function setLetterTextVisible() {
  letterPaper.classList.add("is-open");
  letterContent.classList.add("is-visible");
  letterContent.querySelectorAll("h2, p").forEach((node) => node.classList.add("is-visible"));
}

function showLetterReader() {
  clearReaderTimers();
  const run = ++readerRun;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  readerOverlay.hidden = false;
  document.body.classList.add("modal-open");
  letterPaper.hidden = true;
  letterPaper.classList.remove("is-open");
  letterPaper.scrollTop = 0;
  readerWindow.scrollTop = 0;
  letterOpeningStage.hidden = false;
  letterOpeningStage.classList.remove("is-settling");
  readerWindow.classList.remove("is-envelope-opening", "is-unfolding");
  letterContent.classList.remove("is-fire-revealing", "is-visible");
  letterContent.querySelectorAll("h2, p").forEach((node) => node.classList.remove("is-visible"));
  openingInProgress = true;

  // Reset animation classes and force a fresh first frame on every open.
  void readerOverlay.offsetWidth;
  void letterOpeningStage.offsetWidth;
  closeReaderButton.focus({ preventScroll: true });

  const revealParchment = () => {
    if (run !== readerRun || readerOverlay.hidden) return;
    letterOpeningStage.hidden = true;
    letterPaper.hidden = false;
    letterPaper.scrollTop = 0;
    readerWindow.scrollTop = 0;
    readerWindow.classList.remove("is-envelope-opening");
    void letterPaper.offsetWidth;
    readerWindow.classList.add("is-unfolding");
    openingInProgress = false;
    openLetterButtons.forEach((button) => { button.disabled = false; });

    if (prefersReducedMotion) {
      setLetterTextVisible();
      return;
    }

    letterContent.classList.add("is-fire-revealing");
    // A fallback guarantees the full text is readable even if a browser drops an animation.
    scheduleReaderStep(run, setLetterTextVisible, 3200);
  };

  if (prefersReducedMotion) {
    letterOpeningStage.hidden = true;
    letterPaper.hidden = false;
    readerWindow.classList.add("is-unfolding");
    openingInProgress = false;
    setLetterTextVisible();
    return;
  }

  readerWindow.classList.add("is-envelope-opening");
  // Envelope floats up and softens; parchment then glides into view.
  scheduleReaderStep(run, () => {
    letterOpeningStage.classList.add("is-settling");
    scheduleReaderStep(run, revealParchment, 420);
  }, 1150);
}
function beginLetterOpening(trigger) {
  if (openingInProgress || !readerOverlay.hidden) return;
  lastLetterTrigger = trigger;
  openingInProgress = true;

  if (envelope) {
    envelope.classList.remove("is-opening");
    void envelope.offsetWidth;
    envelope.classList.add("is-opening");
  }

  showLetterReader();
}

openLetterButtons.forEach((button) => {
  button.addEventListener("click", () => beginLetterOpening(button));
});

function closeLetterReader() {
  clearReaderTimers();
  readerRun += 1;
  readerOverlay.hidden = true;
  readerWindow.scrollTop = 0;
  document.body.classList.remove("modal-open");
  readerWindow.classList.remove("is-envelope-opening", "is-unfolding");
  letterOpeningStage.classList.remove("is-settling");
  letterContent.classList.remove("is-fire-revealing", "is-visible");
  letterContent.querySelectorAll("h2, p").forEach((node) => node.classList.remove("is-visible"));
  letterOpeningStage.hidden = false;
  letterPaper.hidden = true;
  letterPaper.classList.remove("is-open");
  openingInProgress = false;
  envelope?.classList.remove("is-opening");
  openLetterButtons.forEach((button) => { button.disabled = false; });
  (lastLetterTrigger || openLetterButtons[0])?.focus({ preventScroll: true });
}

closeReaderButton.addEventListener("click", closeLetterReader);
readerOverlay.addEventListener("click", (event) => {
  if (event.target.classList.contains("reader-backdrop")) closeLetterReader();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!readerOverlay.hidden) closeLetterReader();
  else if (!cloverComplete.hidden) closeCloverCelebration();
});

// Start at the first wish; initial UI copy already matches this item.
updateCloverProgress();
