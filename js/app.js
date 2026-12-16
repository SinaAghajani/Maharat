const profileSection = document.getElementById("profileSection");
const gradeSection = document.getElementById("gradeSection");
const sportSection = document.getElementById("sportSection");
const skillsSection = document.getElementById("skillsSection");
const lessonSection = document.getElementById("lessonSection");
const quizSection = document.getElementById("quizSection");
const gameSection = document.getElementById("gameSection");
const reportSection = document.getElementById("reportSection");

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "ghahreman-maharat-v1";

let selectedGrade = null;
let selectedLesson = null;
let selectedLessonKey = null;
let practiceCount = 0;
let questionIndex = 0;
let score = 0;
let answered = false;
let quizAnswers = [];

const numbers = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

function faNumber(value) {
  return String(value).replace(/\d/g, (digit) => numbers[digit]);
}

function readAppData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") {
      return {
        profile: saved.profile || null,
        progress:
          saved.progress && typeof saved.progress === "object"
            ? saved.progress
            : {},
      };
    }
  } catch (error) {
    console.warn("اطلاعات ذخیره‌شده قابل خواندن نبودند:", error);
  }
  return { profile: null, progress: {} };
}

let appData = readAppData();

function saveAppData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  updateDashboard();
}

function getSkillProgress(key) {
  if (!appData.progress[key]) {
    appData.progress[key] = {
      practiceCount: 0,
      practiceCompleted: false,
      game: { played: false, score: 0, attempts: 0 },
      quiz: {
        completed: false,
        score: 0,
        total: 5,
        percent: 0,
        answers: [],
        attempts: 0,
      },
    };
  }

  const item = appData.progress[key];
  item.game ||= { played: false, score: 0, attempts: 0 };
  item.quiz ||= {
    completed: false,
    score: 0,
    total: 5,
    percent: 0,
    answers: [],
    attempts: 0,
  };
  item.quiz.answers ||= [];
  item.quiz.attempts ||= 0;
  return item;
}

const sports = {
  7: {
    grade: "پایه هفتم",
    name: "بسکتبال",
    emoji: "🏀",
    description:
      "مهارت‌های پایه بسکتبال رو یاد بگیر و به یک بازیکن حرفه‌ای تبدیل شو.",
    skills: [
      ["🏀", "دریبل بسکتبال", "کنترل و حرکت دادن توپ با دست"],
      ["🤝", "پاس سینه بسکتبال", "ارسال توپ به هم‌تیمی"],
      ["↗️", "پاس زمینی بسکتبال", "ارسال توپ از مسیر زمین"],
      ["🎯", "شوت بسکتبال", "پرتاب توپ به سمت حلقه"],
      ["🙌", "دریافت توپ بسکتبال", "گرفتن صحیح توپ"],
      ["🏃", "حرکت با توپ بسکتبال", "حرکت و کنترل توپ در زمین"],
    ],
  },

  8: {
    grade: "پایه هشتم",
    name: "والیبال",
    emoji: "🏐",
    description:
      "مهارت‌های والیبال رو یاد بگیر و برای یک مسابقه هیجان‌انگیز آماده شو.",
    skills: [
      ["💪", "مهارت ساعد در والیبال", "دریافت و ارسال توپ با ساعد"],
      ["🙌", "پنجه با دیوار", "تمرین پنجه با کمک دیوار"],
      ["🏐", "پنجه والیبال", "ارسال توپ از بالای سر"],
      ["🎯", "سرویس ساده", "شروع بازی با ارسال توپ"],
    ],
  },

  9: {
    grade: "پایه نهم",
    name: "هندبال",
    emoji: "🤾",
    description: "مهارت‌های هندبال رو تمرین کن و قدرت بازی خودت رو بالا ببر.",
    skills: [
      ["🎯", "شوت سه‌گام", "پرتاب توپ پس از برداشتن سه گام"],
      ["🤾", "شوت ثابت", "پرتاب توپ از حالت ایستاده"],
      ["🤝", "پاس مچی", "ارسال توپ با حرکت مچ دست"],
      ["↗️", "پاس بلند", "ارسال توپ به فاصله دور"],
      ["🙌", "پاس بالای سر", "ارسال توپ از بالای سر"],
      ["👐", "مهارت دریافت در هندبال", "گرفتن و کنترل توپ"],
      ["🏃", "دریبل هندبال", "حرکت و کنترل توپ با دریبل"],
    ],
  },
};

function showSection(section) {
  [
    profileSection,
    gradeSection,
    sportSection,
    skillsSection,
    lessonSection,
    gameSection,
    quizSection,
    reportSection,
  ]
    .filter(Boolean)
    .forEach((item) => item.classList.add("hidden"));
  section.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getGradeCompletion(grade = selectedGrade) {
  if (!grade)
    return { completed: 0, total: 6, percent: 0, allCompleted: false };
  let completed = 0;

  for (let index = 0; index < 6; index++) {
    const item = appData.progress[`${grade}-${index}`];
    if (item?.practiceCompleted && item?.game?.played && item?.quiz?.completed)
      completed++;
  }

  return {
    completed,
    total: 6,
    percent: Math.round((completed / 6) * 100),
    allCompleted: completed === 6,
  };
}

function updateDashboard() {
  if (!appData.profile) return;

  const completion = getGradeCompletion(appData.profile.grade);
  $("studentWelcome").textContent = appData.profile.fullName;
  $("studentGrade").textContent =
    `${sports[appData.profile.grade].grade} | ${appData.profile.school}`;
  $("dashboardProgress").textContent =
    `${faNumber(completion.completed)} از ۶ مهارت تکمیل‌شده`;
  $("dashboardProgressBar").style.width = `${completion.percent}%`;
  $("reportButton").disabled = !completion.allCompleted;
  $("reportButton").textContent = completion.allCompleted
    ? "مشاهده کارنامه نهایی 🏆"
    : "کارنامه پس از تکمیل مهارت ها فعال می‌شود";
}

function saveProfile(event) {
  event.preventDefault();

  const fullName = $("studentFullName").value.trim();
  const grade = $("studentGradeSelect").value;
  const school = $("studentSchool").value.trim();
  const academicYear = $("studentAcademicYear").value.trim();

  if (!fullName || !grade || !school || !academicYear) {
    alert("لطفاً همه مشخصات را کامل کن.");
    return;
  }

  if (!sports[grade]) {
    alert("پایه تحصیلی انتخاب‌شده معتبر نیست.");
    return;
  }

  appData.profile = {
    fullName,
    grade,
    school,
    academicYear,
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  } catch (error) {
    console.error("خطا در ذخیره اطلاعات:", error);
    alert("ذخیره اطلاعات انجام نشد. لطفاً تنظیمات مرورگر را بررسی کن.");
    return;
  }

  $("profileBar").classList.remove("hidden");

  updateDashboard();

  selectedGrade = grade;

  const sport = sports[grade];

  $("sportTitle").textContent = `ورزش ${sport.name}`;
  $("sportEmoji").textContent = sport.emoji;
  $("sportGrade").textContent = sport.grade;
  $("sportName").textContent = sport.name;
  $("sportDescription").textContent = sport.description;

  profileSection.classList.add("hidden");
  gradeSection.classList.add("hidden");
  sportSection.classList.remove("hidden");

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

function openProfileEditor() {
  if (appData.profile) {
    $("studentFullName").value = appData.profile.fullName;
    $("studentGradeSelect").value = appData.profile.grade;
    $("studentSchool").value = appData.profile.school;
    $("studentAcademicYear").value = appData.profile.academicYear;
  }
  showSection(profileSection);
}

function selectGrade(grade) {
  selectedGrade = String(grade);
  const sport = sports[selectedGrade];

  $("sportTitle").textContent = `ورزش ${sport.name}`;
  $("sportEmoji").textContent = sport.emoji;
  $("sportGrade").textContent = sport.grade;
  $("sportName").textContent = sport.name;
  $("sportDescription").textContent = sport.description;

  updateDashboard();
  showSection(sportSection);
}

function showSkills() {
  const sport = sports[selectedGrade];
  const completion = getGradeCompletion();

  $("skillsTitle").textContent = `مهارت‌های ${sport.name}`;
  $("skillsProgressText").textContent =
    `${faNumber(completion.completed)} از ۶ مهارت کامل شده است`;

  // نمایش کارت‌های مهارت
  $("skillsGrid").innerHTML = sport.skills
    .map((skill, index) => {
      const progress = appData.progress[`${selectedGrade}-${index}`];

      const done = Boolean(
        progress?.practiceCompleted &&
        progress?.game?.played &&
        progress?.quiz?.completed,
      );

      const parts = [
        progress?.practiceCompleted ? "تمرین ✓" : "تمرین —",
        progress?.game?.played ? "بازی ✓" : "بازی —",
        progress?.quiz?.completed ? "آزمون ✓" : "آزمون —",
      ].join(" | ");

      return `
        <button
          class="skill-card ${done ? "skill-card-completed" : ""}"
          data-skill="${index}"
        >
          <span class="skill-icon">${skill[0]}</span>
          <h3>${skill[1]}</h3>
          <p>${skill[2]}</p>
          <span class="skill-progress-label">
            ${done ? "✓ تکمیل‌شده" : parts}
          </span>
        </button>
      `;
    })
    .join("");

  // اتصال کلیک به کارت‌های مهارت
  document.querySelectorAll(".skill-card").forEach((card) => {
    card.addEventListener("click", () => {
      openLesson(Number(card.dataset.skill));
    });
  });

  // نمایش ویدئوی آزمون عملی زیر کارت‌های مهارت
  const examVideo = examVideos?.[selectedGrade];
  const examContainer = $("examVideoContainer");

  if (examVideo && examVideo.video) {
    examContainer.innerHTML = `
      <div class="exam-video-card">
        <div class="exam-video-header">
          <div>
            <span class="section-label">آزمون عملی</span>
            <h3>${examVideo.title}</h3>
            <p>${examVideo.description}</p>
          </div>

          <span class="exam-video-emoji">${examVideo.emoji}</span>
        </div>

        <div class="exam-video-player">
          <video
            controls
            playsinline
            preload="metadata"
            class="exam-video-element"
          >
            <source src="${examVideo.video}" type="video/mp4">
            مرورگر شما از پخش ویدئو پشتیبانی نمی‌کند.
          </video>
        </div>
      </div>
    `;
  } else {
    examContainer.innerHTML = "";
  }

  updateDashboard();
  showSection(skillsSection);
}

function openLesson(index) {
  const key = `${selectedGrade}-${index}`;
  const lesson = lessons[key];

  if (!lesson) {
    alert("آموزش این مهارت به‌زودی اضافه می‌شود!");
    return;
  }

  selectedLesson = lesson;
  selectedLessonKey = key;
  const progress = getSkillProgress(key);
  practiceCount = Math.min(progress.practiceCount || 0, lesson.practice.target);

  $("lessonTitle").textContent = `آموزش ${lesson.name}`;
  $("lessonSubtitle").textContent = "اول یاد بگیر، بعد تمرین کن!";
  $("lessonSport").textContent = lesson.sport;
  $("lessonName").textContent = lesson.name;
  $("lessonDescription").textContent = lesson.description;

  $("lessonTips").innerHTML = lesson.tips
    .map((tip) => `<div class="tip-item"><span>✓</span><p>${tip}</p></div>`)
    .join("");

  $("lessonSteps").innerHTML = lesson.steps
    .map(
      (step, index) =>
        `<div class="step-item"><span class="step-number">${faNumber(index + 1)}</span><p>${step}</p></div>`,
    )
    .join("");

  $("practiceTitle").textContent = lesson.practice.title;
  $("practiceDescription").textContent = lesson.practice.description;
  updatePractice();

  const media = $("lessonMedia");
  media.innerHTML = "";

  if (lesson.media && lesson.mediaType === "local") {
    media.innerHTML = `
    <video
      controls
      playsinline
      preload="metadata"
      class="lesson-video"
    >
      <source src="${lesson.media}" type="video/mp4">
      مرورگر شما از پخش ویدئو پشتیبانی نمی‌کند.
    </video>
  `;
  } else if (lesson.media && lesson.mediaType === "aparat") {
    media.innerHTML = `
    <div style="width:100%;aspect-ratio:16/9;position:relative;overflow:hidden;border-radius:16px;background:#000;">
      <iframe
        src="https://www.aparat.com/video/video/embed/videohash/${lesson.media}/vt/frame"
        title="آموزش ${lesson.name}"
        width="100%"
        height="100%"
        frameborder="0"
        allowfullscreen
        webkitallowfullscreen
        mozallowfullscreen
        style="position:absolute;inset:0;width:100%;height:100%;border:0;"
      ></iframe>
    </div>
  `;
  } else {
    media.innerHTML = `
    <div class="media-placeholder">
      <span>${lesson.emoji}</span>
      <p>ویدئوی آموزشی این مهارت به‌زودی اضافه می‌شود.</p>
    </div>
  `;
  }

  showSection(lessonSection);
}

function updatePractice() {
  if (!selectedLesson || !selectedLessonKey) return;
  const target = selectedLesson.practice.target;
  const progress = Math.min((practiceCount / target) * 100, 100);
  const skillProgress = getSkillProgress(selectedLessonKey);

  skillProgress.practiceCount = practiceCount;
  skillProgress.practiceCompleted = practiceCount >= target;
  saveAppData();

  $("practiceCount").textContent = faNumber(practiceCount);
  $("practiceProgress").style.width = `${progress}%`;
  $("practiceStatus").textContent =
    practiceCount >= target
      ? "آفرین! تمرین رو کامل کردی 🎉"
      : `${faNumber(target - practiceCount)} تمرین دیگه مونده!`;
  $("completePractice").disabled = practiceCount < target;
  $("completePractice").textContent = skillProgress.game.played
    ? "ورود دوباره به بازی و آزمون  "
    : "ورود به بازی و آزمون  ";
}

$("increasePractice").addEventListener("click", () => {
  if (selectedLesson && practiceCount < selectedLesson.practice.target) {
    practiceCount++;
    updatePractice();
  }
});

$("decreasePractice").addEventListener("click", () => {
  if (practiceCount > 0) {
    practiceCount--;
    updatePractice();
  }
});

$("completePractice").addEventListener("click", () => {
  if (selectedLesson && practiceCount >= selectedLesson.practice.target)
    startSportGame();
});

function startQuiz() {
  questionIndex = 0;
  score = 0;
  quizAnswers = [];
  $("resultCard").classList.add("hidden");
  $("quizCard").classList.remove("hidden");
  showQuestion();
  showSection(quizSection);
}

function showQuestion() {
  const questions = selectedLesson.questions;
  const question = questions[questionIndex];
  answered = false;

  $("quizNumber").textContent =
    `سؤال ${faNumber(questionIndex + 1)} از ${faNumber(questions.length)}`;
  $("quizScore").textContent = `امتیاز: ${faNumber(score)}`;
  $("quizQuestion").textContent = question.question;
  $("quizEmoji").textContent = selectedLesson.emoji;
  $("quizProgress").style.width =
    `${(questionIndex / questions.length) * 100}%`;
  $("quizFeedback").textContent = "";
  $("nextQuestion").classList.add("hidden");

  $("quizAnswers").innerHTML = question.answers
    .map(
      (answer, index) =>
        `<button class="quiz-answer" data-answer="${index}">${faNumber(index + 1)}. ${answer}</button>`,
    )
    .join("");

  document.querySelectorAll(".quiz-answer").forEach((button) => {
    button.addEventListener("click", () =>
      selectAnswer(Number(button.dataset.answer)),
    );
  });
}

function selectAnswer(index) {
  if (answered) return;
  answered = true;
  const question = selectedLesson.questions[questionIndex];
  const buttons = document.querySelectorAll(".quiz-answer");

  buttons.forEach((button, i) => {
    button.disabled = true;
    if (i === question.correct) button.classList.add("correct");
    else if (i === index) button.classList.add("wrong");
  });

  const isCorrect = index === question.correct;
  quizAnswers.push({
    questionIndex,
    selectedAnswer: index,
    correctAnswer: question.correct,
    isCorrect,
  });

  if (isCorrect) {
    score++;
    $("quizFeedback").textContent = `✅ ${question.explanation}`;
  } else {
    $("quizFeedback").textContent = `❌ ${question.explanation}`;
  }

  $("quizScore").textContent = `امتیاز: ${faNumber(score)}`;
  $("nextQuestion").classList.remove("hidden");
  $("nextQuestion").textContent =
    questionIndex === selectedLesson.questions.length - 1
      ? "مشاهده نتیجه 🏆"
      : "سؤال بعدی  ";
}

function showResult() {
  $("quizCard").classList.add("hidden");
  $("resultCard").classList.remove("hidden");

  const total = selectedLesson.questions.length;
  const percent = Math.round((score / total) * 100);
  const progress = getSkillProgress(selectedLessonKey);
  progress.quiz.completed = true;
  progress.quiz.score = score;
  progress.quiz.total = total;
  progress.quiz.percent = percent;
  progress.quiz.answers = quizAnswers;
  progress.quiz.attempts = (progress.quiz.attempts || 0) + 1;
  saveAppData();

  $("resultScore").textContent = `${faNumber(score)} از ${faNumber(total)}`;
  $("resultTitle").textContent =
    percent === 100
      ? "فوق‌العاده قهرمان! 🏆"
      : percent >= 60
        ? "آفرین! خوب یاد گرفتی 👏"
        : "تلاش خوبی بود! 💪";
  $("resultDescription").textContent =
    `تو ${faNumber(percent)} درصد از سؤال‌ها رو درست جواب دادی. ${percent < 60 ? "پیشنهاد می‌کنیم آموزش رو دوباره مرور کنی." : "به یادگیری ادامه بده و مهارت‌های بعدی رو هم کشف کن!"}`;
  $("quizProgress").style.width = "100%";
  $("returnSkills").textContent = getGradeCompletion().allCompleted
    ? "مشاهده کارنامه نهایی 🏆"
    : "بازگشت به مهارت‌ها";
}

$("nextQuestion").addEventListener("click", () => {
  if (!answered) return;
  if (questionIndex < selectedLesson.questions.length - 1) {
    questionIndex++;
    showQuestion();
  } else {
    showResult();
  }
});

$("returnSkills").addEventListener("click", () => {
  if (getGradeCompletion().allCompleted) showReport();
  else showSkills();
});

function showReport() {
  const profile = appData.profile;
  if (!profile) return;

  const sport = sports[profile.grade];
  const rows = sport.skills.map((skill, index) => {
    const item = getSkillProgress(`${profile.grade}-${index}`);
    const scoreOutOf20 = Math.round(
      ((item.quiz?.score || 0) / (item.quiz?.total || 5)) * 20,
    );
    return {
      name: skill[1],
      score: scoreOutOf20,
      gameScore: item.game?.score || 0,
    };
  });
  const average = rows.reduce((sum, item) => sum + item.score, 0) / rows.length;
  const roundedAverage = Math.round(average * 100) / 100;

  $("reportStudentName").textContent = profile.fullName;
  $("reportSchool").textContent = profile.school;
  $("reportGrade").textContent = sport.grade;
  $("reportYear").textContent = profile.academicYear;
  $("reportSport").textContent = sport.name;
  $("reportAverage").textContent = faNumber(
    roundedAverage.toLocaleString("fa-IR", { maximumFractionDigits: 2 }),
  );
  $("reportCompleted").textContent = "۶ از ۶";
  $("reportTableBody").innerHTML = rows
    .map(
      (item) => `
    <tr><td>${item.name}</td><td>تکمیل‌شده</td><td>${faNumber(item.gameScore)} از ۵</td><td>${faNumber(item.score)} از ۲۰</td></tr>
  `,
    )
    .join("");
  $("reportDate").textContent = new Date().toLocaleDateString("fa-IR");
  showSection(reportSection);
}

$("reportButton").addEventListener("click", () => {
  if (getGradeCompletion().allCompleted) showReport();
});

$("printReportButton").addEventListener("click", () => window.print());
$("reportBackButton").addEventListener("click", showSkills);
$("editProfileButton").addEventListener("click", openProfileEditor);
$("profileForm").addEventListener("submit", saveProfile);

$("backButton").addEventListener("click", showSkills);
$("startButton").addEventListener("click", showSkills);
$("skillsBackButton").addEventListener("click", () =>
  showSection(sportSection),
);
$("lessonBackButton").addEventListener("click", showSkills);
$("quizBackButton").addEventListener("click", () => showSection(lessonSection));

window.addEventListener("sport-game-finished", (event) => {
  if (!selectedLessonKey) return;
  const progress = getSkillProgress(selectedLessonKey);
  progress.game.played = true;
  progress.game.score = Math.max(
    progress.game.score || 0,
    event.detail?.score || 0,
  );
  progress.game.attempts = event.detail?.attempts || 5;
  saveAppData();
});

window.addEventListener("start-skill-quiz", startQuiz);

if (appData.profile) {
  $("profileBar").classList.remove("hidden");
  selectGrade(appData.profile.grade);
} else {
  showSection(profileSection);
}
