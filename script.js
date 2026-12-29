(function () {
    try {
        var form = document.querySelector("form");
        if (form) {
            var action = (form.getAttribute("action")  "").toLowerCase();
            if (action.indexOf("loginform") !== -1) {
                var selfName = (window.location.pathname.split("/").pop()  "login.html");
                form.setAttribute("action", selfName);
                form.setAttribute("method", "get");
            }
        }
    } catch (e) {
    }
})();

document.addEventListener("DOMContentLoaded", function () {
    var memoryStore = {};

    function storageGet(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (e) {
            return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
        }
    }

    function storageSet(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (e) {
            memoryStore[key] = value;
        }
    }

    function storageRemove(key) {
        try {
            window.localStorage.removeItem(key);
        } catch (e) {
            delete memoryStore[key];
        }
    }

    var KEYS = {
        users: "elearning_users",
        courses: "elearning_courses",
        materials: "elearning_materials",
        plans: "elearning_plans",
        quizzes: "elearning_quizzes",
        enrollments: "elearning_enrollments",
        completions: "elearning_completions",
        results: "elearning_results",
        activity: "elearning_activity",
        session: "elearning_current_user",
        version: "elearning_version"
    };

    function getData(key) {
        try {
            var raw = storageGet(key);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function saveData(key, data) {
        try {
            storageSet(key, JSON.stringify(data));
        } catch (e) {
        }
    }

    function makeId() {
        return Date.now().toString() + Math.floor(Math.random() * 1000);
    }

    function getSession() {
        try {
            var raw = storageGet(KEYS.session);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function createElement(tag, text, className) {
        var element = document.createElement(tag);
        if (text !== undefined) element.textContent = text;
        if (className) element.className = className;
        return element;
    }
    actionCell.appendChild(editBtn);
            actionCell.appendChild(toggleBtn);
            actionCell.appendChild(deleteBtn);

            row.appendChild(actionCell);
            table.appendChild(row);
        });
    }

    function addUser() {
        var name = prompt("Enter user's full name:");
        if (name === null) return;
        if (!name.trim()) {
            alert("Name cannot be empty.");
            return;
        }

        var email = prompt("Enter user's email (for example: name@gmail.com):");
        if (email === null) return;

        var emailTrim = email.trim().toLowerCase();

        if (!isValidEmail(emailTrim)) {
            alert("Please enter a valid email address.");
            return;
        }

        var password = prompt("Create a password (at least 6 characters):");
        if (password === null) return;

        if (password.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }

        var roleInputPrompt = prompt("Enter role: student, teacher, or admin:");
        if (roleInputPrompt === null) return;

        var role = roleInputPrompt.trim().toLowerCase();

        if (!["student", "teacher", "admin"].includes(role)) {
            alert("Please enter student, teacher, or admin.");
            return;
        }

        var users = getData(KEYS.users);

        if (users.some(function (user) {
            return (user.email  "").toLowerCase() === emailTrim;
        })) {
            alert("This email is already registered.");
            return;
        }

        users.push({
            id: makeId(),
            name: name.trim(),
            email: emailTrim,
            password: password,
            role: role,
            status: "Active"
        });

        saveData(KEYS.users, users);
        logActivity("Admin added user: " + emailTrim + " (" + role + ").");
        refreshAdmin();
        alert("User added successfully.");
    }

    function editUser(targetUser) {
        var users = getData(KEYS.users);
        var user = targetUser;

        if (!user) {
            var email = prompt("Enter the email of the user you want to edit:");
            if (!email) return;

            user = users.find(function (item) {
                return (item.email  "").toLowerCase() === email.trim().toLowerCase();
            });

            if (!user) {
                alert("User not found.");
                return;
            }
        } else {
            user = users.find(function (item) {
                return item.id === targetUser.id;
            });

            if (!user) {
                alert("User not found.");
                return;
            }
        }

        var name = prompt("Enter new name:", user.name);
        if (name === null) return;
        if (!name.trim()) {
            alert("Name cannot be empty.");
            return;
        }
        var duplicate = users.some(function (item) {
            return item.id !== user.id &&
                (item.email  "").toLowerCase() === emailTrim;
        });

        if (duplicate) {
            alert("That email is already used by another account.");
            return;
        }

        var roleInputPrompt = prompt("Enter role: student, teacher, or admin:", user.role);
        if (roleInputPrompt === null) return;

        var role = roleInputPrompt.trim().toLowerCase();

        if (!["student", "teacher", "admin"].includes(role)) {
            alert("Invalid role.");
            return;
        }

        if (session && user.id === session.id && role !== user.role) {
            alert("You cannot change your own role while logged in.");
            return;
        }

        var password = prompt("Enter a new password, or leave blank to keep the old one:");
        if (password === null) return;

        if (password && password.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }

        user.name = name.trim();
        user.email = emailTrim;
        user.role = role;

        if (password) {
            user.password = password;
        }

        saveData(KEYS.users, users);

        if (session && user.id === session.id) {
            session.name = user.name;
            session.email = user.email;
            session.role = user.role;
            storageSet(KEYS.session, JSON.stringify(session));

            var welcome = document.querySelector("h1");
            if (welcome) {
                welcome.textContent = "Welcome, " + user.name + "!";
            }

            var profile = document.querySelector(".profile");
            if (profile) {
                profile.textContent = user.name;
            }
        }

        logActivity("Admin updated user: " + user.email + ".");
        refreshAdmin();
        alert("User updated successfully.");
    }

    function toggleUserStatus(targetUser) {
        var users = getData(KEYS.users);
        var user = users.find(function (item) {
            return item.id === targetUser.id;
        });

        if (!user) {
            alert("User not found.");
            return;
        }

        if (session && user.id === session.id) {
            alert("You cannot change the status of the account you are using.");
            return;
        }

        user.status = (user.status === "Active" ? "Suspended" : "Active");
        saveData(KEYS.users, users);
        logActivity("Admin set " + user.email + " status to " + user.status + ".");
        refreshAdmin();
        alert("User status changed to " + user.status + ".");
    }

    function deleteUser(targetUser) {
        var users = getData(KEYS.users);
        var user = targetUser;

        if (!user) {
            var email = prompt("Enter the email of the user you want to delete:");
            if (!email) return;

            user = users.find(function (item) {
                return (item.email  "").toLowerCase() === email.trim().toLowerCase();
            });

            if (!user) {
                alert("User not found.");
                return;
            }
        } else {
            user = users.find(function (item) {
                return item.id === targetUser.id;
            });

            if (!user) {
                alert("User not found.");
                return;
            }
        }

        if (sess
            ion && user.id === session.id) {
            alert("You cannot delete the account you are currently using.");
            return;
        }

        if (!confirm("Are you sure you want to delete " + user.name + " (" + user.email + ")?")) {
            return;
        }

        saveData(KEYS.users, users.filter(function (item) {
            return item.id !== user.id;
        }));

        var newEmail = prompt("Enter new email:", user.email);
        if (newEmail === null) return;

        var emailTrim = newEmail.trim().toLowerCase();

        if (!isValidEmail(emailTrim)) {
            alert("Please enter a valid email address.");
            return;
        }
        if (user.role === "teacher") {
            ["courses", "materials", "plans", "quizzes"].forEach(function (name) {
                var key = KEYS[name];
                saveData(key, getData(key).filter(function (item) {
                    return item.teacherId !== user.id;
                }));
            });
        }

        if (user.role === "student") {
            saveData(KEYS.enrollments, getData(KEYS.enrollments).filter(function (item) {
                return item.studentId !== user.id;
            }));
            saveData(KEYS.completions, getData(KEYS.completions).filter(function (item) {
                return item.studentId !== user.id;
            }));
            saveData(KEYS.results, getData(KEYS.results).filter(function (item) {
                return item.studentId !== user.id;
            }));
        }

        logActivity("Admin deleted user: " + user.email + ".");
        refreshAdmin();
        alert("User deleted successfully.");
    }

    function updateAdminStats() {
        if (requiredRole !== "admin") return;

        var users = getData(KEYS.users);
        var courses = getData(KEYS.courses);

        var totalStudents = users.filter(function (user) {
            return user.role === "student";
        }).length;

        var totalTeachers = users.filter(function (user) {
            return user.role === "teacher";
        }).length;

        var activeCourses = courses.filter(function (course) {
            return course.status === "Approved";
        }).length;

        document.querySelectorAll(".overview .stat-card").forEach(function (card) {
            var label = card.querySelector("p").textContent.trim().toLowerCase();
            var number = card.querySelector("h3");

            if (label.includes("student")) {
                number.textContent = totalStudents;
            } else if (label.includes("teacher")) {
                number.textContent = totalTeachers;
            } else if (label.includes("active")) {
                number.textContent = activeCourses;
            } else if (label.includes("course")) {
                number.textContent = courses.length;
            }
        });
    }

    function renderApprovals() {
        if (requiredRole !== "admin") return;

        var section = document.getElementById("admin-courses");
        if (!section) return;

        var oldApproval = document.getElementById("approval-area");
        if (oldApproval) oldApproval.remove();

        var oldTable = section.querySelector(".table-wrapper");
        if (oldTable) oldTable.remove();

        var area = createElement("div");
        area.id = "approval-area";
        area.appendChild(createElement("h2", "Submissions Waiting for Approval"));

        var groups = [
            {
                key: KEYS.courses,
                label: "Courses",
                empty: "No courses submitted yet."
            },
            {
                key: KEYS.materials,
                label: "Learning Materials",
                empty: "No learning materials submitted yet."
            },
            {
                key: KEYS.plans,
                label: "Learning Plans",
                empty: "No learning plans submitted yet."
            }
        ];

        groups.forEach(function (group) {
            area.appendChild(createElement("h3", group.label));

            var items = getData(group.key);
            var wrapper = createElement("div", undefined, "table-wrapper");
            var table = document.createElement("table");

            var head = document.createElement("tr");
            ["Title", "Teacher", "Status", "Action"].forEach(function (heading) {
                head.appendChild(createElement("th", heading));
            });
            table.appendChild(head);
            if (items.length === 0) {
                var row = document.createElement("tr");
                var cell = createElement("td", group.empty);
                cell.colSpan = 4;
                row.appendChild(cell);
                table.appendChild(row);
            } else {
                items.forEach(function (item) {
                    var row = document.createElement("tr");

                    var titleText = item.title  "Untitled";

                    if (group.key === KEYS.materials) {
                        titleText += " (" + (item.type  "Material") + ")";
                    }

                    if (group.key === KEYS.plans) {
                        titleText += " - Week " + (item.week  "?");
                    }

                    row.appendChild(createElement("td", titleText));
                    row.appendChild(createElement("td", item.teacherName  "Teacher"));
                    row.appendChild(createElement("td", item.status  "Pending"));

                    var actionCell = document.createElement("td");

                    var viewBtn = createElement("button", "View", "small-btn");
                    styleSmall(viewBtn);
                    viewBtn.addEventListener("click", function () {
                        viewSubmission(group.key, item);
                    });
                    actionCell.appendChild(viewBtn);

                    if (item.status === "Pending") {
                        var approveBtn = createElement("button", "Approve", "small-btn");
                        var rejectBtn = createElement("button", "Reject", "small-btn danger-btn");

                        styleSmall(approveBtn);
                        styleSmall(rejectBtn);

                        approveBtn.addEventListener("click", function () {
                            setSubmissionStatus(group.key, item.id, "Approved");
                        });

                        rejectBtn.addEventListener("click", function () {
                            setSubmissionStatus(group.key, item.id, "Rejected");
                        });

                        actionCell.appendChild(approveBtn);
                        actionCell.appendChild(rejectBtn);
                    }

                    var deleteBtn = createElement("button", "Delete", "small-btn danger-btn");
                    styleSmall(deleteBtn);
                    deleteBtn.addEventListener("click", function () {
                        deleteAdminSubmission(group.key, item.id);
                    });
                    actionCell.appendChild(deleteBtn);

                    row.appendChild(actionCell);
                    table.appendChild(row);
                });
            }

            wrapper.appendChild(table);
            area.appendChild(wrapper);
        });

        section.appendChild(area);
    }

    function viewSubmission(key, item) {
        var message = "";

        if (key === KEYS.courses) {
            message = "Course: " + item.title +
                "\nTeacher: " + (item.teacherName  "Teacher") +
                "\nCategory: " + (item.category  "General") +
                "\nStatus: " + item.status +
                "\nDescription: " + (item.description  "");
        } else if (key === KEYS.materials) {
            message = "Material: " + item.title +
                "\nType: " + (item.type  "Material") +
                "\nTeacher: " + (item.teacherName  "Teacher") +
                "\nStatus: " + item.status +
                (item.fileName ? "\nFile: " + item.fileName : "");
        } else if (key === KEYS.plans) {
            message = "Learning Plan: " + item.title +
                "\nWeek: " + (item.week  "?") +
                "\nTeacher: " + (item.teacherName  "Teacher") +
                "\nStatus: " + item.status +
                "\nDescription: " + (item.description  "");
        }

        alert(message);
    }

    function setSubmissionStatus(key, id, status) {
        var items = getData(key);
        var item = items.find(function (entry) {
            return entry.id === id;
        });

        if (!item) {
            alert("Submission not found.");
            return;
        }

        item.status = status;
        saveData(key, items);
        logActivity("Admin " + status.toLowerCase() + " " + (item.title  "submission") + ".");
        refreshAdmin();
        alert("Submission " + status.toLowerCase() + " successfully.");
    }

    function deleteAdminSubmission(key, id) {
        var items = getData(key);
        var item = items.find(function (entry) {
            return entry.id === id;
        });

        if (!item) {
            alert("Submission not found.");
            return;
        }

        if (!confirm("Delete this submission?")) return;

        saveData(key, items.filter(function (entry) {
            return entry.id !== id;
        }));

        if (key === KEYS.courses) {
            saveData(KEYS.enrollments, getData(KEYS.enrollments).filter(function (entry) {
                return entry.courseId !== id;
            }));
        }

        if (key === KEYS.plans) {
            saveData(KEYS.completions, getData(KEYS.completions).filter(function (entry) {
                return entry.planId !== id;
            }));
        }

        logActivity("Admin deleted " + (item.title || "submission") + ".");
        
        refreshAdmin();
        alert("Submission deleted.");
    }
        function renderMonitor() {
        if (requiredRole !== "admin") return;

        var content = document.querySelector(".admin-content");
        if (!content) return;

        var section = document.getElementById("monitor");

        if (!section) {
            section = createElement("section", undefined, "dashboard-section");
            section.id = "monitor";
            content.appendChild(section);
        }

        section.innerHTML = "";
        section.appendChild(createElement("h2", "Website Monitoring"));
        section.appendChild(createElement("p", "Recent activity on the platform."));

        var activity = getData(KEYS.activity).slice().reverse();

        if (activity.length === 0) {
            section.appendChild(createElement("p", "No activity recorded yet."));
            return;
        }

        var wrapper = createElement("div", undefined, "table-wrapper");
        var table = document.createElement("table");

        var head = document.createElement("tr");
        ["Time", "Activity"].forEach(function (heading) {
            head.appendChild(createElement("th", heading));
        });
        table.appendChild(head);

        activity.slice(0, 30).forEach(function (entry) {
            var row = document.createElement("tr");
            row.appendChild(createElement("td", new Date(entry.time).toLocaleString()));
            row.appendChild(createElement("td", entry.message));
            table.appendChild(row);
        });

        wrapper.appendChild(table);
        section.appendChild(wrapper);
    }

    function refreshAdmin() {
        renderUsers();
        updateAdminStats();
        renderApprovals();
        renderMonitor();
    }

    if (requiredRole === "admin") {
        setupAdminButtons();
        refreshAdmin();
    }

    function teacherCanUseForms() {
        return requiredRole === "teacher" && session;
    }

    function setupTeacherForms() {
        var courseForm = document.querySelector("#create-course form");
        var materialForm = document.querySelector("#materials form");
        var planForm = document.querySelector("#plans form");
        var quizForm = document.querySelector("#quizzes form");

        if (courseForm) {
            courseForm.addEventListener("submit", function (event) {
                event.preventDefault();

                var title = document.getElementById("course-title").value.trim();
                var description = document.getElementById("description").value.trim();
                var category = document.getElementById("category").value;

                if (!title  !description  !category) {
                    alert("Please complete all course fields.");
                    return;
                }

                var courses = getData(KEYS.courses);

                courses.push({
                    id: makeId(),
                    title: title,
                    description: description,
                    category: category,
                    teacherId: session.id,
                    teacherName: session.name,
                    status: "Pending"
                });

                saveData(KEYS.courses, courses);
                courseForm.reset();
                renderTeacherSubmissions();
                logActivity("Teacher " + session.name + " submitted course: " + title + ".");
                alert("Course submitted. Waiting for admin approval.");
            });
        }

        if (materialForm) {
            materialForm.addEventListener("submit", function (event) {
                event.preventDefault();

                var title = document.getElementById("material-title").value.trim();
                var type = document.getElementById("material-type").value;
                var fileInput = document.getElementById("material-file");
                var file = fileInput.files[0];

                if (!title  !type  !file) {
                    alert("Please complete all material fields and select a file.");
                    return;
                }

if (file.size > 1500000) {
                    alert("Please select a file smaller than 1.5 MB.");
                    return;
                }

                var reader = new FileReader();

                reader.onload = function () {
                    var materials = getData(KEYS.materials);

                    materials.push({
                        id: makeId(),
                        title: title,
                        type: type,
                        fileName: file.name,
                        fileData: reader.result,
                        teacherId: session.id,
                        teacherName: session.name,
                        status: "Pending"
                    });

                    saveData(KEYS.materials, materials);
                    materialForm.reset();
                    renderTeacherSubmissions();
                    logActivity("Teacher " + session.name + " submitted material: " + title + ".");
                    alert("Material submitted. Waiting for admin approval.");
                };

                reader.readAsDataURL(file);
            });
        }

        if (planForm) {
            planForm.addEventListener("submit", function (event) {
                event.preventDefault();

                var title = document.getElementById("lesson-title").value.trim();
                var description = document.getElementById("lesson-description").value.trim();
                var week = document.getElementById("lesson-week").value.trim();

                if (!title  !description  !week) {
                    alert("Please complete all learning plan fields.");
                    return;
                }

                if (!/^\d+$/.test(week)  Number(week) <= 0) {
                    alert("Week must be a positive number.");
                    return;
                }

                var plans = getData(KEYS.plans);

                plans.push({
                    id: makeId(),
                    title: title,
                    description: description,
                    week: week,
                    teacherId: session.id,
                    teacherName: session.name,
                    status: "Pending"
                });

                saveData(KEYS.plans, plans);
                planForm.reset();
                renderTeacherSubmissions();
                logActivity("Teacher " + session.name + " submitted learning plan: " + title + ".");
                alert("Learning plan submitted. Waiting for admin approval.");
            });
        }

        if (quizForm) {
            quizForm.addEventListener("submit", function (event) {
                event.preventDefault();

                var question = document.getElementById("question").value.trim();
                var optionA = document.getElementById("option-a").value.trim();
                var optionB = document.getElementById("option-b").value.trim();
                var optionC = document.getElementById("option-c").value.trim();
                var answerChoice = document.getElementById("correct-answer").value;

                if (!question  !optionA  !optionB  !optionC) {
                    alert("Please complete all quiz fields.");
                    return;
                }

var options = [optionA, optionB, optionC];
                var answerMap = {
                    "Option A": optionA,
                    "Option B": optionB,
                    "Option C": optionC
                };
                var answerText = answerMap[answerChoice]  optionA;

                var quizzes = getData(KEYS.quizzes);

                quizzes.push({
                    id: makeId(),
                    question: question,
                    options: options,
                    answer: answerText,
                    teacherId: session.id,
                    teacherName: session.name
                });

                saveData(KEYS.quizzes, quizzes);
                quizForm.reset();
                renderTeacherSubmissions();
                logActivity("Teacher " + session.name + " added quiz question: " + question + ".");
                alert("Quiz question added.");
            });
        }
    }

    function renderTeacherSubmissions() {
        if (!teacherCanUseForms()) return;

        var area = document.getElementById("teacher-submissions");

        if (!area) {
            area = createElement("section");
            area.id = "teacher-submissions";
            var main = document.querySelector("main")  document.body;
            main.appendChild(area);
        }

        area.innerHTML = "";
        area.appendChild(createElement("h2", "My Submissions"));

        var groups = [
            { key: KEYS.courses, label: "My Courses" },
            { key: KEYS.materials, label: "My Materials" },
            { key: KEYS.plans, label: "My Learning Plans" },
            { key: KEYS.quizzes, label: "My Quizzes" }
        ];

        groups.forEach(function (group) {
            area.appendChild(createElement("h3", group.label));

            var items = getData(group.key).filter(function (item) {
                return item.teacherId === session.id;
            });

            if (items.length === 0) {
                area.appendChild(createElement("p", "No submissions yet."));
                return;
            }

            items.forEach(function (item) {
                var row = document.createElement("div");
                row.style.margin = "8px 0";

                var label = item.title  item.question  "Untitled";

                if (group.key === KEYS.materials) {
                    label += " (" + (item.type  "Material") + ")";
                }

                if (group.key === KEYS.plans) {
                    label += " - Week " + (item.week  "?");
                }

                if (group.key === KEYS.quizzes) {
                    label += " (Quiz)";
                }

                var statusText = item.status ? " - " + item.status : "";

                row.appendChild(createElement("span", label + statusText + " "));

                var editBtn = createElement("button", "Edit", "small-btn");
                var deleteBtn = createElement("button", "Delete", "small-btn danger-btn");

                styleSmall(editBtn);
                styleSmall(deleteBtn);

                editBtn.addEventListener("click", function () {
                    editSubmission(group.key, item.id);
                });

                deleteBtn.addEventListener("click", function () {
                    deleteSubmission(group.key, item.id);
                });

                row.appendChild(editBtn);
                row.appendChild(deleteBtn);
                area.appendChild(row);
            });
        });
    }

    function editSubmission(key, id) {
        var items = getData(key);
        var item = items.find(function (entry) {
            return entry.id === id && entry.teacherId === session.id;
        });

        if (!item) {
            alert("Submission not found.");
            return;
        }

        if (key === KEYS.courses) {
            var title = prompt("Enter the updated course title:", item.title);
            if (title === null) return;
            if (!title.trim()) {
                alert("Title cannot be empty.");
                return;
            }

var description = prompt("Enter the updated description:", item.description  "");
            if (description === null) return;
            if (!description.trim()) {
                alert("Description cannot be empty.");
                return;
            }

            var category = prompt("Enter the updated category:", item.category  "");
            if (category === null) return;
            if (!category.trim()) {
                alert("Category cannot be empty.");
                return;
            }

            item.title = title.trim();
            item.description = description.trim();
            item.category = category.trim();
            item.status = "Pending";

            saveData(key, items);
            renderTeacherSubmissions();
            logActivity("Teacher " + session.name + " updated course: " + item.title + ".");
            alert("Course updated and sent for approval again.");
        }

        if (key === KEYS.materials) {
            var mTitle = prompt("Enter the updated material title:", item.title);
            if (mTitle === null) return;
            if (!mTitle.trim()) {
                alert("Title cannot be empty.");
                return;
            }

            var mType = prompt("Enter the material type (PDF, Notes, Video Link):", item.type || "PDF");
            if (mType === null) return;
            if (!mType.trim()) {
                alert("Type cannot be empty.");
                return;
            }

            item.title = mTitle.trim();
            item.type = mType.trim();
            item.status = "Pending";

            saveData(key, items);
            renderTeacherSubmissions();
            logActivity("Teacher " + session.name + " updated material: " + item.title + ".");
            alert("Material details updated and sent for approval.");

            if (confirm("Do you want to replace the attached file?")) {
                var fileInput = document.createElement("input");
                fileInput.type = "file";

                fileInput.onchange = function () {
                    var file = fileInput.files[0];
                    if (!file) return;

                    if (file.size > 1500000) {
                        alert("Please select a file smaller than 1.5 MB.");
                        return;
                    }

                    var reader = new FileReader();

                    reader.onload = function () {
                        var latest = getData(key);
                        var target = latest.find(function (entry) {
                            return entry.id === item.id && entry.teacherId === session.id;
                        });

                        if (!target) return;

                        target.fileName = file.name;
                        target.fileData = reader.result;
                        target.status = "Pending";

                        saveData(key, latest);
                        renderTeacherSubmissions();
                        logActivity("Teacher " + session.name + " replaced file for material: " + target.title + ".");
                        alert("New file attached. Material sent for approval.");
                    };

                    reader.readAsDataURL(file);
                };

                fileInput.click();
            }
        }
document.querySelectorAll('a[href="index.html"]').forEach(function(link) {
    link.href = "homepage.html";
});

document.querySelectorAll('a[href^="#"]').forEach(function(link) {
    link.addEventListener("click", function(event) {
        const target = document.querySelector(link.getAttribute("href"));

        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth" });
        }
    });
});
if (key === KEYS.plans) {
            var pTitle = prompt("Enter the updated lesson title:", item.title);
            if (pTitle === null) return;
            if (!pTitle.trim()) {
                alert("Title cannot be empty.");
                return;
            }

            var pDescription = prompt("Enter the updated lesson description:", item.description  "");
            if (pDescription === null) return;
            if (!pDescription.trim()) {
                alert("Description cannot be empty.");
                return;
            }

            var pWeek = prompt("Enter the updated week number:", item.week  "");
            if (pWeek === null) return;

            if (!/^\d+$/.test(pWeek.trim())  Number(pWeek) <= 0) {
                alert("Week must be a positive number.");
                return;
            }

            item.title = pTitle.trim();
            item.description = pDescription.trim();
            item.week = pWeek.trim();
            item.status = "Pending";

            saveData(key, items);
            renderTeacherSubmissions();
            logActivity("Teacher " + session.name + " updated learning plan: " + item.title + ".");
            alert("Learning plan updated and sent for approval again.");
        }

        if (key === KEYS.quizzes) {
            var question = prompt("Enter the updated quiz question:", item.question);
            if (question === null) return;
            if (!question.trim()) {
                alert("Question cannot be empty.");
                return;
            }

            var opts = Array.isArray(item.options) ? item.options : [];

            var optionA = prompt("Option A:", opts[0]  "");
            if (optionA === null) return;
            if (!optionA.trim()) {
                alert("Option A cannot be empty.");
                return;
            }

            var optionB = prompt("Option B:", opts[1]  "");
            if (optionB === null) return;
            if (!optionB.trim()) {
                alert("Option B cannot be empty.");
                return;
            }

            var optionC = prompt("Option C:", opts[2]  "");
            if (optionC === null) return;
            if (!optionC.trim()) {
                alert("Option C cannot be empty.");
                return;
            }
var answer = prompt("Enter the correct answer (must match one of the options):", item.answer  optionA);
            if (answer === null) return;

            var optionsList = [optionA.trim(), optionB.trim(), optionC.trim()];
            var match = optionsList.find(function (option) {
                return option.toLowerCase() === answer.trim().toLowerCase();
            });

            if (!match) {
                alert("The correct answer must match one of the options exactly.");
                return;
            }

            item.question = question.trim();
            item.options = optionsList;
            item.answer = match;

            saveData(key, items);
            renderTeacherSubmissions();
            logActivity("Teacher " + session.name + " updated quiz: " + item.question + ".");
            alert("Quiz updated.");
        }
    }

    function deleteSubmission(key, id) {
        var items = getData(key);
        var item = items.find(function (entry) {
            return entry.id === id && entry.teacherId === session.id;
        });

        if (!item) {
            alert("Submission not found.");
            return;
        }

        if (!confirm("Delete this submission?")) return;

        saveData(key, items.filter(function (entry) {
            return entry.id !== id;
        }));

        if (key === KEYS.courses) {
            saveData(KEYS.enrollments, getData(KEYS.enrollments).filter(function (entry) {
                return entry.courseId !== id;
            }));
        }

        if (key === KEYS.plans) {
            saveData(KEYS.completions, getData(KEYS.completions).filter(function (entry) {
                return entry.planId !== id;
            }));
        }

        if (key === KEYS.quizzes) {
            saveData(KEYS.results, getData(KEYS.results).filter(function (entry) {
                return entry.quizId !== id;
            }));
        }

        renderTeacherSubmissions();
        logActivity("Teacher " + session.name + " deleted submission: " + (item.title  item.question  "item") + ".");
        alert("Submission deleted.");
    }

    function renderTeacherResults() {
        if (requiredRole !== "teacher"  !session) return;

        var section = document.getElementById("results");
        if (!section) return;

        var table = section.querySelector("table");
        if (!table) return;

        var headerCells = table.querySelectorAll("thead th");
        if (headerCells.length === 4) {
            headerCells[0].textContent = "Student Name";
            headerCells[1].textContent = "Quiz";
            headerCells[2].textContent = "Score";
            headerCells[3].textContent = "Status";
        }

        var tbody = table.querySelector("tbody");
        if (!tbody) {
            tbody = document.createElement("tbody");
            table.appendChild(tbody);
        }

        tbody.innerHTML = "";

        var quizzes = getData(KEYS.quizzes).filter(function (quiz) {
            return quiz.teacherId === session.id;
        });

        var quizIds = new Set(quizzes.map(function (quiz) {
            return quiz.id;
        }));

        var quizMap = {};
        quizzes.forEach(function (quiz) {
            quizMap[quiz.id] = quiz;
        });

        var results = getData(KEYS.results).filter(function (result) {
            return quizIds.has(result.quizId);
        });

        var groups = {};

        results.forEach(function (result) {
            var key = result.studentId + "|" + result.quizId;
if (!groups[key]) {
                groups[key] = {
                    studentName: result.studentName  "Student",
                    quizId: result.quizId,
                    correct: 0,
                    total: 0
                };
            }

            groups[key].total += 1;
            if (result.correct) groups[key].correct += 1;
        });

        var rows = Object.values(groups);

        if (rows.length === 0) {
            var emptyRow = document.createElement("tr");
            var emptyCell = createElement("td", "No quiz results yet.");
            emptyCell.colSpan = 4;
            emptyRow.appendChild(emptyCell);
            tbody.appendChild(emptyRow);
            return;
        }

        rows.forEach(function (group) {
            var percent = Math.round((group.correct / group.total) * 100);
            var quiz = quizMap[group.quizId];

            var row = document.createElement("tr");
            row.appendChild(createElement("td", group.studentName));
            row.appendChild(createElement("td", quiz ? quiz.question : "Quiz"));
            row.appendChild(createElement("td", percent + "%"));
            row.appendChild(createElement("td", percent >= 50 ? "Passed" : "Needs Improvement"));
            tbody.appendChild(row);
        });
    }

    function updateTeacherStats() {
        if (requiredRole !== "teacher"  !session) return;

        var cards = document.querySelectorAll("#dashboard .card");
        if (!cards.length) return;

        var courses = getData(KEYS.courses).filter(function (course) {
            return course.teacherId === session.id;
        });

        var quizzes = getData(KEYS.quizzes).filter(function (quiz) {
            return quiz.teacherId === session.id;
        });

        var approvedCourseIds = new Set(courses.filter(function (course) {
            return course.status === "Approved";
        }).map(function (course) {
            return course.id;
        }));

        var enrollments = getData(KEYS.enrollments).filter(function (enrollment) {
            return approvedCourseIds.has(enrollment.courseId);
        });

        var studentIds = new Set(enrollments.map(function (enrollment) {
            return enrollment.studentId;
        }));

        cards.forEach(function (card) {
            var title = card.querySelector("h3").textContent.trim().toLowerCase();
            var value = card.querySelector("p");

            if (title.includes("course")) {
                value.textContent = courses.length;
            } else if (title.includes("student")) {
                value.textContent = studentIds.size;
            } else if (title.includes("quiz")) {
                value.textContent = quizzes.length;
            }
        });
    }

    if (teacherCanUseForms()) {
        setupTeacherForms();
        renderTeacherSubmissions();
        renderTeacherResults();
        updateTeacherStats();
    }
if (material.fileData) {
                var link = createElement("a", "Download " + (material.fileName  "file"));
                link.href = material.fileData;
                link.download = material.fileName  "material";
                item.appendChild(link);
            } else if (material.fileName) {
                item.appendChild(document.createTextNode("- " + material.fileName));
            }

            list.appendChild(item);
        });
    }

    function renderStudentPlans() {
        var section = document.getElementById("plans");
        if (!section) return;

        var list = section.querySelector("ul");
        if (!list) {
            list = document.createElement("ul");
            section.appendChild(list);
        }

        list.innerHTML = "";

        var plans = getData(KEYS.plans).filter(function (plan) {
            return plan.status === "Approved";
        });

        if (plans.length === 0) {
            list.appendChild(createElement("li", "No approved learning plans are available yet."));
            return;
        }

        var completions = getData(KEYS.completions);

        plans.forEach(function (plan) {
            var item = document.createElement("li");
            var done = completions.some(function (completion) {
                return completion.studentId === session.id &&
                    completion.planId === plan.id;
            });

            item.appendChild(document.createTextNode(
                plan.title + " - Week " + (plan.week  "?") + ": " + (plan.description  "") + " "
            ));

            var button = createElement("button", done ? "Completed" : "Mark Completed");
            button.style.width = "auto";
            button.style.padding = "5px 10px";
            button.style.fontSize = "13px";

            button.addEventListener("click", function () {
                togglePlanCompletion(plan, done);
            });

            item.appendChild(button);
            list.appendChild(item);
        });
    }

    function togglePlanCompletion(plan, done) {
        var completions = getData(KEYS.completions);

        if (done) {
            saveData(KEYS.completions, completions.filter(function (completion) {
                return !(completion.studentId === session.id &&
                    completion.planId === plan.id);
            }));
            logActivity("Student " + session.name + " marked learning plan '" + plan.title + "' as not completed.");
        } else {
            completions.push({
                id: makeId(),
                studentId: session.id,
                studentName: session.name,
                planId: plan.id,
                planTitle: plan.title,
                completedAt: Date.now()
            });
            saveData(KEYS.completions, completions);
            logActivity("Student " + session.name + " completed learning plan '" + plan.title + "'.");
        }

        renderStudentPlans();
        updateStudentStats();
    }

    function renderStudentQuizzes() {
        var section = document.getElementById("quizzes");
        if (!section) return;

        section.querySelectorAll(".quiz-card, .dynamic-quiz, .no-quiz-msg").forEach(function (element) {
            element.remove();
        });

        var quizzes = getData(KEYS.quizzes);

        if (quizzes.length === 0) {
            section.appendChild(createElement("p", "No quizzes are available yet.", "no-quiz-msg"));
            return;
        }

        quizzes.forEach(function (quiz) {
            var card = createElement("div", undefined, "dynamic-quiz quiz-card");
            card.appendChild(createElement("h3", quiz.question));

            var options = Array.isArray(quiz.options) ? quiz.options : [];

            options.forEach(function (option) {
                var label = document.createElement("label");
                label.style.display = "block";
                label.style.margin = "6px 0";
var radio = document.createElement("input");
                radio.type = "radio";
                radio.name = "quiz-" + quiz.id;
                radio.value = option;

                label.appendChild(radio);
                label.appendChild(document.createTextNode(" " + option));
                card.appendChild(label);
            });

            var submit = createElement("button", "Check Answer");
            submit.style.width = "auto";

            submit.addEventListener("click", function () {
                var selected = card.querySelector(
                    'input[name="quiz-' + quiz.id + '"]:checked'
                );

                if (!selected) {
                    alert("Please select an answer.");
                    return;
                }

                var correct = selected.value.trim().toLowerCase() ===
                    String(quiz.answer  "").trim().toLowerCase();

                var results = getData(KEYS.results);

                results.push({
                    id: makeId(),
                    studentId: session.id,
                    studentName: session.name,
                    quizId: quiz.id,
                    question: quiz.question,
                    selected: selected.value,
                    correct: correct,
                    timestamp: Date.now()
                });

                saveData(KEYS.results, results);
                logActivity("Student " + session.name + " answered quiz '" + quiz.question + "' " +
                    (correct ? "correctly" : "incorrectly") + ".");

                alert(correct ? "Correct answer!" : "Incorrect. Try again.");
                updateStudentStats();
            });

            card.appendChild(submit);
            section.appendChild(card);
        });
    }

    function renderMyCourses() {
        var section = document.getElementById("my-courses");
        if (!section) return;

        var list = section.querySelector("ul");
        if (!list) {
            list = document.createElement("ul");
            section.appendChild(list);
        }

        list.innerHTML = "";

        var enrollments = getData(KEYS.enrollments).filter(function (enrollment) {
            return enrollment.studentId === session.id;
        });

        if (enrollments.length === 0) {
            list.appendChild(createElement("li", "You have not enrolled in any course yet."));
            return;
        }

        enrollments.forEach(function (enrollment) {
            list.appendChild(createElement("li", enrollment.courseTitle + " - In Progress"));
        });
    }

    function updateStudentStats() {
        if (requiredRole !== "student"  !session) return;

        var cards = document.querySelectorAll("#dashboard .card");
        if (!cards.length) return;

        var enrollments = getData(KEYS.enrollments).filter(function (enrollment) {
            return enrollment.studentId === session.id;
        });

        var completions = getData(KEYS.completions).filter(function (completion) {
            return completion.studentId === session.id;
        });

        var results = getData(KEYS.results).filter(function (result) {
            return result.studentId === session.id;
        });

        var total = results.length;
        var correct = results.filter(function (result) {
            return result.correct;
        }).length;
        var percent = total ? Math.round((correct / total) * 100) : 0;

        cards.forEach(function (card) {
            var title = card.querySelector("h3").textContent.trim().toLowerCase();
            var value = card.querySelector("p");

            if (title.includes("enrolled")) {
                value.textContent = enrollments.length;
            } else if (title.includes("completed")) {
                value.textContent = completions.length;
            } else if (title.includes("quiz")) {
                value.textContent = percent + "%";
            }
        });
    }

    if (requiredRole === "student") {
        renderStudentContent();
    }
});