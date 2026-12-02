// =====================================================================
// 1. الربط الحي مع تبويب "سجل شهادات المحاضرات" في ملف "بيانات نموذج التعارف"
// =====================================================================
const LECTURE_CERTS_CSV_URL = "https://docs.google.com/spreadsheets/d/1XYGFKzAljz0yTO9e67obcjqM6WJG8533kbNEfaCV9zc/export?format=csv&gid=1246985802";

// =====================================================================
// 2. الإعدادات الثابتة للشهادة (اللوجو + الإمضاء الجاهز للربط)
//    - عند رفع ملف اللوجو مع الموقع ضع اسمه في logoUrl (مثلاً "logo.png") أو رابط مباشر له
//    - عند إرسال صورة الإمضاء ضع اسمها في signatureImageUrl (مثلاً "signature.png")
// =====================================================================
const FIXED_CERTIFICATE_TEMPLATE = {
  logoUrl: "logo.png", // اللوجو المفرغ
  signatureImageUrl: "signature.png", // الإمضاء المفرغ
  monogram: "SG",
  brandHeader: "SAMY GAMAL",
  brandSubHeader: "Samy Gamal Isakhron • Psychologist | Mental Health & Psychological Counseling",
  titleAr: "شهادة حضور محاضرة",
  titleEn: "Certificate of Lecture Attendance",
  statementAr: "يشهد الأخصائي النفسي سامي جمال اسخرون بأن:",
  lectureLabelAr: "قد حضر محاضرة بعنوان:",
  trainerLabelAr: "المحاضر: سامي جمال اسخرون",
  trainerRoleAr: "Psychologist | Mental Health Counseling",
  signatureFallbackText: "Samy Gamal",
  portfolioNote: "مرجع التحقق والبورتفوليو • Verification & Portfolio Reference",
  defaultHours: "3 ساعات تدريبية",
  defaultDate: "23/11/2026"
};

// تفاصيل المحاضرات / التوبيكات (تُحدّث هنا أو تُقرأ تلقائياً من الشيت)
const LECTURE_TOPICS_DETAILS = {
  "مشاعرك مش ضدك – رحلة لفهم القلق": {
    titleAr: "مشاعرك مش ضدك: رحلة لفهم القلق",
    descriptionAr:
      "تتناول المحاضرة فهم القلق والتمييز بين القلق الطبيعي والمفرط، والتعرّف على أسبابه وتأثيره على التفكير والمخ والجسم. كما تستعرض العلاقة بين الأفكار والقلق، وأساليب إدارة الضغوط وتنظيم الانفعالات وتقنيات التكيف مع المواقف الضاغطة، وتسلّط الضوء على العادات الداعمة للصحة النفسية، ومتى تكون الاستعانة بمساعدة نفسية متخصصة ضرورية.",
    hours: "3 ساعات تدريبية",
    date: "23/11/2026"
  }
};

// بيانات احتياطية من تبويب "سجل شهادات المحاضرات"
const fallbackRecords = [
  {
    verifyCode: "CERT-SG-2026-001",
    nationalId: "29507261601113",
    nameAr: "أنطوني نبيل شفيق نصر",
    nameEn: "Antony Nabil Shafik Nasr",
    course: "مشاعرك مش ضدك – رحلة لفهم القلق",
    certType: "حضور",
    lecturer: "سامي جمال اسخرون",
    hours: "3",
    issueDate: "23/11/2026",
    status: "صادرة",
    notes: "شهادة عربي وإنجليزي"
  },
  {
    verifyCode: "CERT-SG-2026-002",
    nationalId: "29307120201821",
    nameAr: "ميرنا نبيل عدلي بنيامين",
    nameEn: "Merna Nabil Adly Beniamin",
    course: "مشاعرك مش ضدك – رحلة لفهم القلق",
    certType: "حضور",
    lecturer: "سامي جمال اسخرون",
    hours: "3",
    issueDate: "23/11/2026",
    status: "صادرة",
    notes: "شهادة عربي وإنجليزي"
  },
  {
    verifyCode: "CERT-SG-2026-003",
    nationalId: "28112072402161",
    nameAr: "ماري ممدوح عطيه برسوم",
    nameEn: "Mary Mamdouh Attia Barsoum",
    course: "مشاعرك مش ضدك – رحلة لفهم القلق",
    certType: "حضور",
    lecturer: "سامي جمال اسخرون",
    hours: "3",
    issueDate: "23/11/2026",
    status: "صادرة",
    notes: "شهادة عربي وإنجليزي"
  }
];

function parseCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function cleanText(val) {
  return (val || "").replace(/\s+/g, " ").trim();
}

function normalizeDigits(val) {
  const arabicMap = {
    "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
    "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9"
  };
  return cleanText(val).replace(/[٠-٩]/g, (d) => arabicMap[d] || d);
}

function formatHoursDisplay(rawHours) {
  const cleaned = cleanText(rawHours);
  if (!cleaned) return FIXED_CERTIFICATE_TEMPLATE.defaultHours;
  if (cleaned.includes("ساع")) return cleaned;
  return `${cleaned} ساعات تدريبية`;
}

function parseRecordsFromCSV(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) return [];

  let headerRowIdx = -1;
  for (let i = 0; i < Math.min(lines.length, 8); i++) {
    const cols = parseCSVLine(lines[i]);
    if (cols.some((c) => c.includes("كود الشهادة"))) {
      headerRowIdx = i;
      break;
    }
  }

  const startRow = headerRowIdx >= 0 ? headerRowIdx + 1 : 4;
  const rows = [];

  for (let i = startRow; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    const verifyCode = cleanText(cols[0]);
    const nameAr = cleanText(cols[1]);
    if (!verifyCode || !nameAr || verifyCode.startsWith("إجمالي")) continue;

    rows.push({
      verifyCode,
      nameAr,
      nameEn: cleanText(cols[2]),
      nationalId: normalizeDigits(cols[3]),
      course: cleanText(cols[4]),
      certType: cleanText(cols[5]),
      lecturer: cleanText(cols[6]),
      hours: cleanText(cols[7]),
      issueDate: cleanText(cols[8]),
      status: cleanText(cols[9]) || "صادرة",
      notes: cleanText(cols[13])
    });
  }

  return rows;
}

let cachedRecords = null;

async function getRecords() {
  if (cachedRecords) return cachedRecords;
  try {
    const url = LECTURE_CERTS_CSV_URL + "&t=" + Date.now();
    const res = await fetch(url);
    if (!res.ok) throw new Error("Network error");
    const csv = await res.text();
    const parsed = parseRecordsFromCSV(csv);
    cachedRecords = parsed.length > 0 ? parsed : fallbackRecords;
    return cachedRecords;
  } catch (err) {
    console.warn("استخدام البيانات الاحتياطية:", err);
    cachedRecords = fallbackRecords;
    return cachedRecords;
  }
}

function populateCoursesDropdown(records) {
  const select = document.getElementById("courseSelect");
  const allTopics = new Set(Object.keys(LECTURE_TOPICS_DETAILS));

  records.forEach((r) => {
    const c = cleanText(r.course);
    if (c) allTopics.add(c);
  });

  select.innerHTML = `<option value="">-- اختر المحاضرة أو التوبيك --</option>`;
  allTopics.forEach((topicTitle) => {
    const opt = document.createElement("option");
    opt.value = topicTitle;
    opt.textContent = topicTitle;
    select.appendChild(opt);
  });
}

function mountHeaderLogo() {
  const slot = document.getElementById("headerLogoSlot");
  if (!slot) return;
  if (FIXED_CERTIFICATE_TEMPLATE.logoUrl) {
    slot.innerHTML = `<img src="${FIXED_CERTIFICATE_TEMPLATE.logoUrl}" alt="SAMY GAMAL Logo" class="portal-header-logo" />`;
  } else {
    slot.innerHTML = `<span style="color:#11473c;font-weight:800;font-size:1.1rem;">${FIXED_CERTIFICATE_TEMPLATE.monogram}</span>`;
  }
}

function renderCertLogoBox() {
  if (FIXED_CERTIFICATE_TEMPLATE.logoUrl) {
    return `<div class="brand-logo-box"><img src="${FIXED_CERTIFICATE_TEMPLATE.logoUrl}" alt="SAMY GAMAL Logo" class="brand-logo-img" /></div>`;
  }
  return `<div class="brand-logo-box"><div class="brand-monogram">${FIXED_CERTIFICATE_TEMPLATE.monogram}</div></div>`;
}

function renderSignatureBlock() {
  if (FIXED_CERTIFICATE_TEMPLATE.signatureImageUrl) {
    return `<img src="${FIXED_CERTIFICATE_TEMPLATE.signatureImageUrl}" alt="توقيع المحاضر" class="cert-sig-img" />`;
  }
  return `<div class="cert-sig-line">${FIXED_CERTIFICATE_TEMPLATE.signatureFallbackText}</div>`;
}

function getTopicDetails(courseKey, record) {
  const matchedKey = Object.keys(LECTURE_TOPICS_DETAILS).find(
    (k) => cleanText(k).toLowerCase() === cleanText(courseKey).toLowerCase()
  );
  const preset = matchedKey ? LECTURE_TOPICS_DETAILS[matchedKey] : {};

  return {
    titleAr: preset.titleAr || cleanText(record.course) || cleanText(courseKey),
    descriptionAr:
      preset.descriptionAr ||
      cleanText(record.notes) ||
      "شهادة حضور مشاركة في برنامج توعوي وتدريبي متخصص في مجال الصحة النفسية والإرشاد النفسي.",
    hoursDisplay: cleanText(record.hours)
      ? formatHoursDisplay(record.hours)
      : preset.hours || FIXED_CERTIFICATE_TEMPLATE.defaultHours,
    dateDisplay:
      cleanText(record.issueDate) ||
      preset.date ||
      FIXED_CERTIFICATE_TEMPLATE.defaultDate
  };
}

function buildOfficialCertificateHtml(record, selectedCourse) {
  const details = getTopicDetails(selectedCourse, record);

  return `
    <div class="cert-sheet">
      <div class="cert-header-brand">
        <div class="brand-identity">
          ${renderCertLogoBox()}
          <div>
            <div class="brand-name-caps">${FIXED_CERTIFICATE_TEMPLATE.brandHeader}</div>
            <div class="brand-specialty">${FIXED_CERTIFICATE_TEMPLATE.brandSubHeader}</div>
          </div>
        </div>
        <div class="cert-code-badge">
          كود الشهادة • CERTIFICATE CODE
          <div>${record.verifyCode}</div>
        </div>
      </div>

      <div class="cert-main-title">
        <h2>${FIXED_CERTIFICATE_TEMPLATE.titleAr}</h2>
        <div class="en-sub">${FIXED_CERTIFICATE_TEMPLATE.titleEn}</div>
      </div>

      <div class="cert-statement">${FIXED_CERTIFICATE_TEMPLATE.statementAr}</div>

      <div class="cert-recipient-banner">
        <div class="cert-recipient-name">${record.nameAr}</div>
      </div>

      <div class="cert-lecture-box">
        <div class="cert-lecture-label">${FIXED_CERTIFICATE_TEMPLATE.lectureLabelAr}</div>
        <div class="cert-lecture-title">${details.titleAr}</div>
        <p class="cert-lecture-desc">${details.descriptionAr}</p>
      </div>

      <div class="cert-meta-bar">
        <div class="cert-meta-item">
          <span>تاريخ المحاضرة / الإصدار</span>
          <strong>${details.dateDisplay}</strong>
        </div>
        <div class="cert-meta-item">
          <span>عدد الساعات</span>
          <strong>${details.hoursDisplay}</strong>
        </div>
        <div class="cert-meta-item">
          <span>كود التحقق</span>
          <strong>${record.verifyCode}</strong>
        </div>
      </div>

      <div class="cert-bottom-sig">
        <div class="cert-ref-note">
          <div>${FIXED_CERTIFICATE_TEMPLATE.portfolioNote}</div>
          <div>الحالة: <strong>${record.status || "صادرة"}</strong></div>
        </div>
        <div class="cert-sig-box">
          ${renderSignatureBlock()}
          <div class="cert-sig-trainer">${FIXED_CERTIFICATE_TEMPLATE.trainerLabelAr}</div>
          <div class="cert-sig-role">${FIXED_CERTIFICATE_TEMPLATE.trainerRoleAr}</div>
        </div>
      </div>

      <div class="actions-row">
        <button type="button" class="action-btn" onclick="window.print()">طباعة / حفظ الشهادة PDF</button>
      </div>
    </div>
  `;
}

// تبديل التبويبات بين (استخراج شهادة) و (التحقق من شهادة)
const tabButtons = document.querySelectorAll(".tab-btn");
const panels = document.querySelectorAll(".panel");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.target;
    tabButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    panels.forEach((p) => p.classList.remove("active"));

    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    document.getElementById(targetId).classList.add("active");
  });
});

// القسم الأول: استخراج الشهادة بالرقم القومي + اختيار المحاضرة
const extractForm = document.getElementById("extractForm");
const nationalIdInput = document.getElementById("nationalIdInput");
const courseSelect = document.getElementById("courseSelect");
const extractResult = document.getElementById("extractResult");

extractForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const natId = normalizeDigits(nationalIdInput.value);
  const selectedCourse = cleanText(courseSelect.value);

  if (!natId || !selectedCourse) return;

  extractResult.innerHTML = `<div class="cert-card">جاري التحقق من صلاحية الاستخراج وتجهيز الشهادة...</div>`;

  const records = await getRecords();
  const match = records.find(
    (r) =>
      normalizeDigits(r.nationalId) === natId &&
      cleanText(r.course).toLowerCase() === selectedCourse.toLowerCase()
  );

  if (match) {
    extractResult.innerHTML = buildOfficialCertificateHtml(match, selectedCourse);
  } else {
    extractResult.innerHTML = `
      <div class="error-box">
        عذراً، لا يوجد سجل مسموح له باستخراج شهادة للرقم القومي <strong>${natId}</strong> في المحاضرة المختارة (<strong>${selectedCourse}</strong>). يرجى التأكد من الرقم القومي واختيار المحاضرة الصحيحة.
      </div>
    `;
  }
});

// القسم الثاني: التحقق من الشهادة برقم التحقق المرجعي فقط
const verifyForm = document.getElementById("verifyForm");
const verifyCodeInput = document.getElementById("verifyCodeInput");
const verifyResult = document.getElementById("verifyResult");

verifyForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const codeQuery = cleanText(verifyCodeInput.value).toUpperCase();
  if (!codeQuery) return;

  verifyResult.innerHTML = `<div class="cert-card">جاري التحقق من رقم الشهادة...</div>`;

  const records = await getRecords();
  const found = records.find(
    (r) => cleanText(r.verifyCode).toUpperCase() === codeQuery
  );

  if (found) {
    const details = getTopicDetails(found.course, found);
    verifyResult.innerHTML = `
      <div class="cert-card">
        <span class="status-pill">✔ الشهادة ${found.status}${found.certType ? " — " + found.certType : ""}</span>
        <div class="cert-row">
          <span class="cert-label">كود الشهادة</span>
          <span class="cert-value">${found.verifyCode}</span>
        </div>
        <div class="cert-row">
          <span class="cert-label">الاسم بالعربية</span>
          <span class="cert-value">${found.nameAr}</span>
        </div>
        <div class="cert-row">
          <span class="cert-label">المحاضرة</span>
          <span class="cert-value">${details.titleAr}</span>
        </div>
        <div class="cert-row">
          <span class="cert-label">عدد الساعات</span>
          <span class="cert-value">${details.hoursDisplay}</span>
        </div>
        <div class="cert-row">
          <span class="cert-label">المحاضر</span>
          <span class="cert-value">${found.lecturer || "سامي جمال اسخرون"}</span>
        </div>
        <div class="cert-row">
          <span class="cert-label">تاريخ الإصدار</span>
          <span class="cert-value">${details.dateDisplay}</span>
        </div>
      </div>
    `;
  } else {
    verifyResult.innerHTML = `
      <div class="error-box">
        لم يتم العثور على شهادة برقم التحقق <strong>${codeQuery}</strong>. يرجى التأكد من كتابة الرقم بشكل صحيح.
      </div>
    `;
  }
});

// تهيئة اللوجو وقائمة المحاضرات عند فتح الصفحة
(async function init() {
  mountHeaderLogo();
  const records = await getRecords();
  populateCoursesDropdown(records);
})();
