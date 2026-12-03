const $ = id => document.getElementById(id);
let studentsList = [], mercyResults = null, isArabic = false;

const t = (en, ar) => isArabic ? ar : en;
const num = n => Number(n).toFixed(2);
const safe = s => String(s).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])
);

// Student Class
class Student {
    static counter = 1;
    #grades;
    #attendance;

    constructor(name, grades, attendance) {
        if (!name.trim()) throw Error(t("Enter student name.","أدخلي اسم الطالب."));
        if (grades.length !== 3 || grades.some(x => !Number.isFinite(x) || x < 0 || x > 100))
            throw Error(t("Grades must be between 0 and 100.","الدرجات يجب أن تكون من 0 إلى 100."));
        if (!Number.isFinite(attendance) || attendance < 0 || attendance > 100)
            throw Error(t("Attendance must be between 0 and 100.","الحضور يجب أن يكون من 0 إلى 100."));

        this.id = Student.counter++;
        this.name = name.trim();
        this.#grades = [...grades];
        this.#attendance = attendance;
    }

    get grades() { return [...this.#grades]; }
    get attendance() { return this.#attendance; }
    get average() { return this.#grades.reduce((a,b) => a+b,0) / 3; }
    get result() { return this.average >= 50 ? "Passed" : "Failed"; }
    get letter() {
        return ["F","E","D","C","B","A"].filter((_,i) =>
            this.average >= [0,50,60,70,80,90][i])[0];
    }
}

// Messages
function message(text, success = false) {
    const box = $("errorMessage");
    box.textContent = text;
    box.style.display = "block";
    box.style.background = success ? "#DDF2E9" : "#FBE5E9";
    box.style.color = success ? "#176D54" : "#B83D56";
    box.style.border = `1px solid ${success ? "#B9E5D3" : "#F0C4CE"}`;
}

function hideMessage() {
    $("errorMessage").textContent = "";
    $("errorMessage").style.display = "none";
}

// Statistics
function updateStatistics() {
    const total = studentsList.length;
    const passed = studentsList.filter(s => s.result === "Passed").length;
    const avg = total ? studentsList.reduce((a,s) => a+s.average,0) / total : 0;

    $("totalStudents").textContent = total;
    $("successfulStudents").textContent = passed;
    $("failedStudents").textContent = total - passed;
    $("overallAverage").textContent = num(avg) + "%";
    $("studentCounter").textContent = t(`${total} Students`, `${total} طالب`);
}

// Student Cards
function displayStudents() {
    const box = $("studentsList");

    if (!studentsList.length) {
        box.innerHTML = `<div class="empty-state">
            <i class="bi bi-mortarboard"></i>
            <h4>${t("No Students Yet","لا يوجد طلاب حتى الآن")}</h4>
            <p>${t("Add your first student to see the academic records here.","أضيفي أول طالب لعرض سجلاته هنا.")}</p>
        </div>`;
        return;
    }

    box.innerHTML = studentsList.map(s => {
        const pass = s.result === "Passed";
        const color = pass ? "#238568" : "#D44F68";
        const status = pass ? t("Passed","ناجح") : t("Failed","راسب");

        return `<div class="student-card ${pass ? "passed" : "failed"}">
            <div class="d-flex align-items-center gap-3">
                <div class="student-avatar">${safe(s.name[0].toUpperCase())}</div>
                <div><h5>${safe(s.name)}</h5>
                <small>Student ID: ${s.id}</small></div>
                <span class="status-${pass ? "passed" : "failed"} ms-auto">${status}</span>
            </div>
            <hr>
            <div class="row g-2 text-center">
                ${s.grades.map((g,i) => `<div class="col-4">
                    <div class="p-2 rounded" style="background:#F1ECF8">
                    <small>${t("Subject","المادة")} ${i+1}</small>
                    <h5>${g}</h5></div></div>`).join("")}
            </div>
            <p class="mt-3 mb-1"><strong>${t("Attendance","الحضور")}: ${num(s.attendance)}%</strong></p>
            <div class="progress"><div class="progress-bar" style="width:${s.attendance}%"></div></div>
            <div class="mt-3 d-flex justify-content-between">
                <span>${t("Average","المتوسط")}: <strong style="color:${color}">${num(s.average)}%</strong></span>
                <span>${t("Grade","التقدير")}: <strong>${s.letter}</strong></span>
            </div>
            <h5 class="mt-2" style="color:${color}">${t("Final Result","النتيجة النهائية")}: ${status}</h5>
        </div>`;
    }).join("");
}

// Add Student
$("studentForm").addEventListener("submit", e => {
    e.preventDefault();
    hideMessage();

    try {
        const name = $("studentName").value;
        const values = ["grade1","grade2","grade3","attendance"].map(id => $(id).value);

        if (values.some(v => v === ""))
            throw Error(t("Please fill in all fields.","من فضلك أدخلي جميع البيانات."));

        const s = new Student(name, values.slice(0,3).map(Number), Number(values[3]));
        studentsList.push(s);

        $("studentForm").reset();
        mercyResults = null;
        $("mercyReport").innerHTML = "";
        displayStudents();
        updateStatistics();
        message(t("Student added successfully!","تمت إضافة الطالب بنجاح!"), true);
    } catch (err) {
        message(err.message);
    }
});

// Mercy Committee
function renderMercy() {
    const box = $("mercyReport");
    if (!mercyResults) return;

    const oldAvg = studentsList.reduce((a,s) => a+s.average,0) / studentsList.length;
    const newAvg = studentsList.reduce((a,s) =>
        a + (mercyResults.find(m => m.id === s.id)?.newAverage ?? s.average),0) / studentsList.length;

    box.innerHTML = `<div class="report-content">
        <div class="text-center">
            <i class="bi bi-award-fill" style="font-size:45px;color:#7050A5"></i>
            <h3 class="report-title">${t("Mercy Committee Report","تقرير لجنة الرأفة")}</h3>
            <p>${t("Academic Performance Improvement Analysis","تحليل تحسين الأداء الأكاديمي")}</p>
        </div>
        <div class="report-summary text-center">
            <div class="row g-3">
                <div class="col-6 col-lg-3"><h4>${studentsList.length}</h4><small>${t("Total Students","إجمالي الطلاب")}</small></div>
                <div class="col-6 col-lg-3"><h4>${mercyResults.length}</h4><small>${t("Eligible Students","المستفيدون")}</small></div>
                <div class="col-6 col-lg-3"><h4>${num(oldAvg)}%</h4><small>${t("Before Mercy","قبل الرأفة")}</small></div>
                <div class="col-6 col-lg-3"><h4>${num(newAvg)}%</h4><small>${t("After Mercy","بعد الرأفة")}</small></div>
            </div>
        </div>
        ${mercyResults.length ? mercyResults.map(s => `
            <div class="mercy-student-item">
                <h6><i class="bi bi-person-circle"></i> ${safe(s.name)}</h6>
                <small>Student ID: ${s.id}</small>
                <span class="status-passed float-end">+5 ${t("Mercy Marks","درجات رأفة")}</span>
                <div class="row mt-3 text-center">
                    <div class="col-6"><small>${t("Before Mercy","قبل الرأفة")}</small><h5>${num(s.oldAverage)}%</h5></div>
                    <div class="col-6"><small>${t("After Mercy","بعد الرأفة")}</small><h5 class="mercy-grade">${num(s.newAverage)}%</h5></div>
                </div>
            </div>`).join("") : `<div class="empty-state">${t("No students are eligible for Mercy Marks.","لا يوجد طلاب مستحقون لدرجات الرأفة.")}</div>`}
        <div class="report-box text-center">
            <h5>${t("Final Overall Average","المتوسط العام النهائي")}</h5>
            <h2 class="final-average">${num(newAvg)}%</h2>
            <p>${t("After applying Mercy Marks","بعد تطبيق درجات الرأفة")}</p>
        </div>
    </div>`;
}

$("mercyBtn").addEventListener("click", () => {
    if (!studentsList.length) {
        $("mercyReport").innerHTML = `<div class="empty-state">${t("Please add students first.","أضيفي الطلاب أولاً.")}</div>`;
        return;
    }

    mercyResults = studentsList
        .filter(s => s.average >= 40 && s.average < 50)
        .map(s => ({id:s.id,name:s.name,oldAverage:s.average,newAverage:s.average+5}));

    renderMercy();
    $("mercyReport").scrollIntoView({behavior:"smooth"});
});

// Language Toggle
$("langBtn").addEventListener("click", () => {
    isArabic = !isArabic;
    document.documentElement.lang = isArabic ? "ar" : "en";
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
    $("langBtn").textContent = isArabic ? "English" : "العربية";

    document.querySelectorAll("[data-en]").forEach(el =>
        el.textContent = el.dataset[isArabic ? "ar" : "en"]
    );

    document.querySelectorAll("[data-en-placeholder]").forEach(el =>
        el.placeholder = el.dataset[isArabic ? "arPlaceholder" : "enPlaceholder"]
    );

    $("dashboardTitle")?.replaceChildren();
    const title = document.querySelector(".dashboard-hero h1");
    if (title) title.innerHTML = isArabic ? "لوحة <span>التحكم الأكاديمية</span>" : 'ACADEMIC <span>DASHBOARD</span>';

    hideMessage();
    displayStudents();
    updateStatistics();
    renderMercy();
});

// Initial Setup
displayStudents();
updateStatistics();
console.log("Academic Dashboard Ready!");