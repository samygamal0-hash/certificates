const certificates = [
  {
    code: "SG-2026-101",
    recipient: "سارة محمود حسن",
    program: "مشاعرك مش ضدك – رحلة لفهم القلق",
    issueDate: "2026-12-04",
    status: "معتمدة",
    fileUrl: "" // ضع رابط صورة أو PDF الشهادة هنا إن وجد
  },
  {
    code: "SG-2026-102",
    recipient: "أحمد طارق عبد الله",
    program: "ورشة إدارة الضغوط النفسية",
    issueDate: "2026-11-15",
    status: "معتمدة",
    fileUrl: ""
  }
];

const form = document.getElementById("verifyForm");
const input = document.getElementById("certCode");
const resultArea = document.getElementById("resultArea");

form.addEventListener("submit", function (e) {
  e.preventDefault();
  const query = input.value.trim().toUpperCase();

  if (!query) return;

  const found = certificates.find(
    (cert) => cert.code.trim().toUpperCase() === query
  );

  if (found) {
    const fileButton = found.fileUrl
      ? `<a class="view-btn" href="${found.fileUrl}" target="_blank" rel="noopener noreferrer">عرض / تحميل الشهادة</a>`
      : "";

    resultArea.innerHTML = `
      <div class="cert-card">
        <span class="status-pill">✔ الشهادة ${found.status}</span>
        <div class="cert-row">
          <span class="cert-label">الرقم المرجعي</span>
          <span class="cert-value">${found.code}</span>
        </div>
        <div class="cert-row">
          <span class="cert-label">اسم المتدرب / المشارك</span>
          <span class="cert-value">${found.recipient}</span>
        </div>
        <div class="cert-row">
          <span class="cert-label">اسم البرنامج / المحاضرة</span>
          <span class="cert-value">${found.program}</span>
        </div>
        <div class="cert-row">
          <span class="cert-label">تاريخ الإصدار</span>
          <span class="cert-value">${found.issueDate}</span>
        </div>
        ${fileButton}
      </div>
    `;
  } else {
    resultArea.innerHTML = `
      <div class="error-box">
        لم يتم العثور على شهادة بالرقم المرجعي <strong>${query}</strong>. يرجى التأكد من كتابة الرقم بشكل صحيح.
      </div>
    `;
  }
});
