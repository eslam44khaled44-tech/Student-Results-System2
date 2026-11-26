/* =====================================================
   STUDENT RESULTS MANAGEMENT SYSTEM
   JAVASCRIPT - LAVENDER DARK THEME
===================================================== */


/* =====================================================
   1. STUDENT CLASS - ENCAPSULATION
===================================================== */

class Student {

    static studentCounter = 1;

    #id;
    #name;
    #grades;
    #attendance;

    constructor(name, grades, attendance) {

        this.#id = Student.studentCounter++;

        this.name = name;
        this.grades = grades;
        this.attendance = attendance;
    }


    // Name Setter
    set name(value) {

        if (!value || value.trim() === "") {
            throw new Error("Student name cannot be empty.");
        }

        this.#name = value.trim();
    }

    // Name Getter
    get name() {
        return this.#name;
    }


    // Grades Setter
    set grades(value) {

        if (!Array.isArray(value) || value.length !== 3) {
            throw new Error("Please enter grades for all 3 subjects.");
        }

        const validGrades = value.every(grade =>
            Number.isFinite(grade) &&
            grade >= 0 &&
            grade <= 100
        );

        if (!validGrades) {
            throw new Error("Grades must be between 0 and 100.");
        }

        this.#grades = [...value];
    }

    // Grades Getter
    get grades() {
        return [...this.#grades];
    }


    // Attendance Setter
    set attendance(value) {

        if (
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error("Attendance must be between 0 and 100.");
        }

        this.#attendance = value;
    }

    // Attendance Getter
    get attendance() {
        return this.#attendance;
    }


    // ID Getter
    get id() {
        return this.#id;
    }


    // Calculate Average Using Reduce
    calculateAverage() {

        const total = this.#grades.reduce(
            (sum, grade) => sum + grade,
            0
        );

        return total / this.#grades.length;
    }


    // Get Letter Grade
    getLetterGrade() {

        const average = this.calculateAverage();

        if (average >= 90) {
            return "A";
        } else if (average >= 80) {
            return "B";
        } else if (average >= 70) {
            return "C";
        } else if (average >= 60) {
            return "D";
        } else if (average >= 50) {
            return "E";
        } else {
            return "F";
        }
    }


    // Get Student Result
    getResult() {

        return this.calculateAverage() >= 50
            ? "Passed"
            : "Failed";
    }

}


/* =====================================================
   2. STUDENTS ARRAY
===================================================== */

let studentsList = [];


/* =====================================================
   3. GET HTML ELEMENTS
===================================================== */

const studentForm = document.getElementById("studentForm");

const studentName = document.getElementById("studentName");

const grade1 = document.getElementById("grade1");
const grade2 = document.getElementById("grade2");
const grade3 = document.getElementById("grade3");

const attendance = document.getElementById("attendance");

const errorMessage = document.getElementById("errorMessage");

const studentsListContainer = document.getElementById("studentsList");

const studentCounter = document.getElementById("studentCounter");

const mercyBtn = document.getElementById("mercyBtn");

const mercyReport = document.getElementById("mercyReport");

const totalStudents = document.getElementById("totalStudents");

const successfulStudents = document.getElementById("successfulStudents");

const failedStudents = document.getElementById("failedStudents");

const overallAverage = document.getElementById("overallAverage");


/* =====================================================
   4. HELPER FUNCTIONS
===================================================== */

// Format numbers
function formatNumber(number) {
    return Number(number).toFixed(2);
}


// Escape HTML
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


// Show Messages
function showMessage(message, type = "error") {

    if (!errorMessage) return;

    errorMessage.textContent = message;

    errorMessage.style.display = "block";

    if (type === "success") {

        errorMessage.style.background = "#DDF2E9";
        errorMessage.style.color = "#176D54";
        errorMessage.style.border = "1px solid #B9E5D3";

    } else {

        errorMessage.style.background = "#FBE5E9";
        errorMessage.style.color = "#B83D56";
        errorMessage.style.border = "1px solid #F0C4CE";
    }
}


// Hide Messages
function hideMessage() {

    if (!errorMessage) return;

    errorMessage.textContent = "";
    errorMessage.style.display = "none";
}


/* =====================================================
   5. UPDATE DASHBOARD STATISTICS
===================================================== */

function updateStatistics() {

    const total = studentsList.length;

    const passed = studentsList.filter(
        student => student.getResult() === "Passed"
    ).length;

    const failed = studentsList.filter(
        student => student.getResult() === "Failed"
    ).length;


    // Calculate Overall Average Using Reduce
    const average = total > 0

        ? studentsList.reduce(
            (sum, student) => sum + student.calculateAverage(),
            0
        ) / total

        : 0;


    if (totalStudents) {
        totalStudents.textContent = total;
    }

    if (successfulStudents) {
        successfulStudents.textContent = passed;
    }

    if (failedStudents) {
        failedStudents.textContent = failed;
    }

    if (overallAverage) {
        overallAverage.textContent = formatNumber(average);
    }

    if (studentCounter) {
        studentCounter.textContent = `${total} Students`;
    }

}


/* =====================================================
   6. DISPLAY STUDENTS
===================================================== */

function displayStudents() {

    if (!studentsListContainer) return;


    // Empty List
    if (studentsList.length === 0) {

        studentsListContainer.innerHTML = `

            <div class="text-center py-5">

                <div style="font-size:55px; color:#7050A5;">
                    <i class="bi bi-people"></i>
                </div>

                <h4 class="mt-3">
                    No Students Yet
                </h4>

                <p>
                    Add your first student to see the results here.
                </p>

            </div>

        `;

        return;
    }


    // Display Every Student
    studentsListContainer.innerHTML = studentsList.map(student => {

        const average = student.calculateAverage();

        const letter = student.getLetterGrade();

        const result = student.getResult();

        const name = escapeHTML(student.name);

        const initial = escapeHTML(
            student.name.charAt(0).toUpperCase()
        );


        // Determine Student Status
        let statusClass = "failed";

        let statusText = "Failed";

        let statusIcon = "bi-x-circle-fill";

        let statusColor = "#D44F68";


        if (result === "Passed") {

            statusClass = "success";

            statusText = "Passed";

            statusIcon = "bi-check-circle-fill";

            statusColor = "#238568";

        } else if (average >= 40) {

            statusClass = "borderline";

            statusText = "Near Success";

            statusIcon = "bi-exclamation-circle-fill";

            statusColor = "#C18A2F";
        }


        return `

            <div class="student-card ${statusClass}">

                <!-- Student Header -->

                <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">

                    <div class="d-flex align-items-center gap-3">

                        <div class="student-avatar">
                            ${initial}
                        </div>

                        <div>

                            <h5 class="mb-1">
                                ${name}
                            </h5>

                            <small class="text-muted">
                                <i class="bi bi-person-badge"></i>
                                Student ID: ${student.id}
                            </small>

                        </div>

                    </div>


                    <span style="
                        background: ${statusColor}18;
                        color: ${statusColor};
                        padding: 8px 13px;
                        border-radius: 10px;
                        font-weight: 700;
                        font-size: 13px;
                    ">

                        <i class="bi ${statusIcon}"></i>
                        ${statusText}

                    </span>

                </div>


                <hr style="border-color:#DDD3E9;">


                <!-- Grades -->

                <div class="row g-3 text-center">

                    <div class="col-4">

                        <div style="
                            background:#F1ECF8;
                            padding:12px;
                            border-radius:12px;
                        ">

                            <small>Subject 1</small>

                            <h5 class="mt-2 mb-0">
                                ${student.grades[0]}
                            </h5>

                        </div>

                    </div>


                    <div class="col-4">

                        <div style="
                            background:#F1ECF8;
                            padding:12px;
                            border-radius:12px;
                        ">

                            <small>Subject 2</small>

                            <h5 class="mt-2 mb-0">
                                ${student.grades[1]}
                            </h5>

                        </div>

                    </div>


                    <div class="col-4">

                        <div style="
                            background:#F1ECF8;
                            padding:12px;
                            border-radius:12px;
                        ">

                            <small>Subject 3</small>

                            <h5 class="mt-2 mb-0">
                                ${student.grades[2]}
                            </h5>

                        </div>

                    </div>

                </div>


                <!-- Attendance -->

                <div class="mt-3">

                    <div class="d-flex justify-content-between mb-2">

                        <strong>
                            <i class="bi bi-calendar-check"></i>
                            Attendance
                        </strong>

                        <strong>
                            ${formatNumber(student.attendance)}%
                        </strong>

                    </div>

                    <div class="progress">

                        <div
                            class="progress-bar"
                            role="progressbar"
                            style="width:${student.attendance}%"
                            aria-valuenow="${student.attendance}"
                            aria-valuemin="0"
                            aria-valuemax="100">
                        </div>

                    </div>

                </div>


                <!-- Average -->

                <div class="mt-4">

                    <div class="d-flex justify-content-between align-items-center mb-2">

                        <strong>
                            <i class="bi bi-graph-up-arrow"></i>
                            Overall Average
                        </strong>

                        <h5 class="mb-0" style="color:${statusColor};">
                            ${formatNumber(average)}%
                        </h5>

                    </div>

                    <div class="progress" style="height:12px;">

                        <div
                            class="progress-bar"
                            role="progressbar"
                            style="
                                width:${average}%;
                                background:${statusColor};
                            "
                            aria-valuenow="${average}"
                            aria-valuemin="0"
                            aria-valuemax="100">
                        </div>

                    </div>

                </div>


                <!-- Final Result -->

                <div class="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2">

                    <div>

                        <small class="text-muted">
                            Letter Grade
                        </small>

                        <h4 class="mb-0" style="color:#654693;">
                            ${letter}
                        </h4>

                    </div>


                    <div class="text-end">

                        <small class="text-muted">
                            Final Result
                        </small>

                        <h5 class="mb-0" style="color:${statusColor};">

                            ${result}

                        </h5>

                    </div>

                </div>

            </div>

        `;

    }).join("");

}


/* =====================================================
   7. ADD NEW STUDENT
===================================================== */

if (studentForm) {

    studentForm.addEventListener("submit", function(event) {

        event.preventDefault();

        hideMessage();

        try {

            // Get Values
            const name = studentName.value.trim();

            const grades = [

                Number(grade1.value),

                Number(grade2.value),

                Number(grade3.value)

            ];

            const attendanceValue = Number(attendance.value);


            // Check Empty Fields
            if (
                name === "" ||
                grade1.value === "" ||
                grade2.value === "" ||
                grade3.value === "" ||
                attendance.value === ""
            ) {

                throw new Error(
                    "Please fill in all student information."
                );

            }


            // Check Grades
            if (!grades.every(grade =>
                Number.isFinite(grade) &&
                grade >= 0 &&
                grade <= 100
            )) {

                throw new Error(
                    "All grades must be between 0 and 100."
                );

            }


            // Create Student Object
            const newStudent = new Student(
                name,
                grades,
                attendanceValue
            );


            // Add Student to Array
            studentsList.push(newStudent);


            // Update Page
            displayStudents();

            updateStatistics();


            // Reset Form
            studentForm.reset();


            // Success Message
            showMessage(
                "Student added successfully!",
                "success"
            );


            console.log(
                "New Student Added:",
                newStudent
            );


        } catch (error) {

            showMessage(error.message, "error");

            console.error("Student Error:", error);

        }

    });

}


/* =====================================================
   8. MERCY COMMITTEE
===================================================== */

if (mercyBtn) {

    mercyBtn.addEventListener("click", function() {

        if (!mercyReport) return;


        // Check Empty Students List
        if (studentsList.length === 0) {

            mercyReport.style.display = "block";

            mercyReport.innerHTML = `

                <div class="text-center p-3">

                    <i class="bi bi-exclamation-circle"
                       style="font-size:35px; color:#C18A2F;">
                    </i>

                    <h5 class="mt-3">
                        No Students Available
                    </h5>

                    <p>
                        Please add students before activating the Mercy Committee.
                    </p>

                </div>

            `;

            return;
        }


        // Filter Students Between 40 and Less Than 50
        const eligibleStudents = studentsList.filter(student => {

            const average = student.calculateAverage();

            return average >= 40 && average < 50;

        });


        // Add 5 Mercy Marks Using Map
        const mercyResults = eligibleStudents.map(student => {

            return {

                id: student.id,

                name: student.name,

                oldAverage: student.calculateAverage(),

                newAverage: Math.min(
                    student.calculateAverage() + 5,
                    100
                )

            };

        });


        // Calculate Average Before Mercy
        const oldOverallAverage = studentsList.reduce(

            (sum, student) => sum + student.calculateAverage(),

            0

        ) / studentsList.length;


        // Calculate Average After Mercy
        // Eligible students receive 5 extra marks.
        const newOverallAverage = studentsList.reduce(

            (sum, student) => {

                const mercyStudent = mercyResults.find(
                    item => item.id === student.id
                );

                const finalAverage = mercyStudent
                    ? mercyStudent.newAverage
                    : student.calculateAverage();

                return sum + finalAverage;

            },

            0

        ) / studentsList.length;


        // Display Report
        mercyReport.style.display = "block";


        // No Eligible Students
        if (mercyResults.length === 0) {

            mercyReport.innerHTML = `

                <div class="report-content">

                    <div class="text-center">

                        <i class="bi bi-info-circle-fill"
                           style="font-size:45px; color:#7050A5;">
                        </i>

                        <h4 class="report-title mt-3">
                            Mercy Committee Report
                        </h4>

                        <p>
                            No students are eligible for Mercy Marks.
                        </p>

                    </div>

                    <div class="report-summary mt-3">

                        <p>
                            <strong>Total Students:</strong>
                            ${studentsList.length}
                        </p>

                        <p>
                            <strong>Eligible Students:</strong>
                            0
                        </p>

                        <p>
                            <strong>Overall Average:</strong>
                            ${formatNumber(oldOverallAverage)}%
                        </p>

                    </div>

                </div>

            `;

            return;
        }


        // Eligible Students HTML
        const studentsReportHTML = mercyResults.map(student => `

            <div class="mercy-student-item">

                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">

                    <div>

                        <h6 class="mb-1">
                            <i class="bi bi-person-circle"
                               style="color:#7050A5;">
                            </i>

                            ${escapeHTML(student.name)}

                        </h6>

                        <small class="text-muted">
                            Student ID: ${student.id}
                        </small>

                    </div>


                    <span style="
                        background:#DDF2E9;
                        color:#238568;
                        padding:7px 12px;
                        border-radius:9px;
                        font-weight:700;
                    ">

                        +5 Mercy Marks

                    </span>

                </div>


                <div class="row mt-3 text-center">

                    <div class="col-6">

                        <small class="text-muted">
                            Before Mercy
                        </small>

                        <h5>
                            ${formatNumber(student.oldAverage)}%
                        </h5>

                    </div>


                    <div class="col-6">

                        <small class="text-muted">
                            After Mercy
                        </small>

                        <h5 class="mercy-grade">
                            ${formatNumber(student.newAverage)}%
                        </h5>

                    </div>

                </div>

            </div>

        `).join("");


        mercyReport.innerHTML = `

            <div class="report-content">


                <!-- Report Title -->

                <div class="text-center mb-4">

                    <div style="
                        font-size:45px;
                        color:#7050A5;
                    ">

                        <i class="bi bi-award-fill"></i>

                    </div>

                    <h3 class="report-title">
                        Mercy Committee Report
                    </h3>

                    <p>
                        Academic Performance Improvement Analysis
                    </p>

                </div>


                <!-- Summary -->

                <div class="report-summary mb-4">

                    <div class="row g-3 text-center">


                        <div class="col-6 col-lg-3">

                            <h4 style="color:#7050A5;">
                                ${studentsList.length}
                            </h4>

                            <small>Total Students</small>

                        </div>


                        <div class="col-6 col-lg-3">

                            <h4 style="color:#238568;">
                                ${mercyResults.length}
                            </h4>

                            <small>Eligible Students</small>

                        </div>


                        <div class="col-6 col-lg-3">

                            <h4 style="color:#D44F68;">
                                ${formatNumber(oldOverallAverage)}%
                            </h4>

                            <small>Before Mercy</small>

                        </div>


                        <div class="col-6 col-lg-3">

                            <h4 style="color:#238568;">
                                ${formatNumber(newOverallAverage)}%
                            </h4>

                            <small>After Mercy</small>

                        </div>


                    </div>

                </div>


                <!-- Eligible Students -->

                <h5 class="report-title mb-3">

                    <i class="bi bi-people-fill"></i>

                    Eligible Students

                </h5>


                ${studentsReportHTML}


                <!-- Final Result -->

                <div class="report-box mt-4 text-center">

                    <h5>
                        <i class="bi bi-graph-up-arrow"
                           style="color:#238568;">
                        </i>

                        Final Overall Average
                    </h5>

                    <h2 class="final-average">
                        ${formatNumber(newOverallAverage)}%
                    </h2>

                    <p class="mb-0">
                        The overall average after applying Mercy Marks.
                    </p>

                </div>


            </div>

        `;


        // Scroll to Report
        mercyReport.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });


        console.log("Mercy Committee Results:", mercyResults);

    });

}


/* =====================================================
   9. INITIAL PAGE SETUP
===================================================== */

updateStatistics();

displayStudents();

console.log(
    "Student Results Management System is Ready!"
);