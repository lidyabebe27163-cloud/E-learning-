(function () {
    try {
        var form = document.querySelector("form");
        if (form) {
            var rawAction = form.getAttribute("action");
            var action = "";
            if (rawAction) action = String(rawAction).toLowerCase();

            if (action.indexOf("loginform") >= 0) {
                var parts = window.location.pathname.split("/");
                var selfName = parts[parts.length - 1];
                if (!selfName) selfName = "login.html";
                form.setAttribute("action", selfName);
                form.setAttribute("method", "get");
            }
        }
    } catch (err) {
        /* ignore */
    }
})();

document.addEventListener("DOMContentLoaded", function () {
    var memoryStore = {};

    function storageGet(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (err) {
            if (Object.prototype.hasOwnProperty.call(memoryStore, key)) {
                return memoryStore[key];
            }
            return null;
        }
    }

    function storageSet(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (err) {
            memoryStore[key] = value;
        }
    }

    function storageRemove(key) {
        try {
            window.localStorage.removeItem(key);
        } catch (err) {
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
            if (!raw) return [];
            var parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
            return [];
        } catch (err) {
            return [];
        }
    }

    function saveData(key, data) {
        try {
            storageSet(key, JSON.stringify(data));
        } catch (err) {
            /* ignore */
        }
    }

    function makeId() {
        return Date.now().toString() + Math.floor(Math.random() * 1000);
    }

    function getSession() {
        try {
            var raw = storageGet(KEYS.session);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (err) {
            return null;
        }
    }

    function createElement(tag, text, className) {
        var element = document.createElement(tag);
        if (text !== undefined) element.textContent = text;
        if (className) element.className = className;
        return element;
    }

    function capitalize(value) {
        var text = "";
        if (value) text = String(value);
        if (!text) return "";
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    function lower(value) {
        if (value === null) return "";
        if (value === undefined) return "";
        return String(value).toLowerCase();
    }

    function textOr(value, fallback) {
        if (value) return String(value);
        return fallback;
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function styleSmall(button) {
        button.style.width = "auto";
        button.style.padding = "6px 10px";
        button.style.fontSize = "13px";
        button.style.margin = "4px 6px 4px 0";
    }

    function logActivity(message) {
        var activity = getData(KEYS.activity);
        activity.push({
            id: makeId(),
            time: Date.now(),
            message: message
        });
        if (activity.length > 100) {
            activity.splice(0, activity.length - 100);
        }
        saveData(KEYS.activity, activity);
    }

    // -----------------------------------------------------------------
    // LOGIN
    // -----------------------------------------------------------------

    function isLoginForm(form) {
        if (!form) return false;
        if (!form.querySelector) return false;
        if (!form.querySelector("#email")) return false;
        if (!form.querySelector("#password")) return false;
        if (!form.querySelector("#role")) return false;
        return true;
    }

    var lastLoginAttempt = 0;

    function attemptLogin() {
        var now = Date.now();
        if (now - lastLoginAttempt < 300) return;
        lastLoginAttempt = now;

        var emailInput = document.getElementById("email");
        var passwordInput = document.getElementById("password");
        var roleInput = document.getElementById("role");

        if (!emailInput) {
            alert("Email field is missing.");
            return;
        }
        if (!passwordInput) {
            alert("Password field is missing.");
            return;
        }
        if (!roleInput) {
            alert("Role field is missing.");
            return;
        }

        var email = emailInput.value.trim().toLowerCase();
        var password = passwordInput.value;
        var role = roleInput.value.toLowerCase();

        if (!email) {
            alert("Please enter your email.");
            return;
        }
        if (!password) {
            alert("Please enter your password.");
            return;
        }

        var users = getData(KEYS.users);
        var user = null;

        for (var i = 0; i < users.length; i++) {
            var account = users[i];
            if (lower(account.email) === email) {
                if (account.password === password) {
                    if (lower(account.role) === role) {
                        var status = "Active";
                        if (account.status) status = account.status;
                        if (status === "Active") {
                            user = account;
                            break;
                        }
                    }
                }
            }
        }

        if (!user) {
            alert("Invalid email, password, or role. Please check your details and try again.");
            return;
        }

        storageSet(KEYS.session, JSON.stringify({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }));

        logActivity(user.name + " (" + user.role + ") logged in.");

        var target = "";
        if (user.role === "admin") target = "admin.html";
        else if (user.role === "teacher") target = "teacher.html";
        else if (user.role === "student") target = "student.html";

        if (!target) {
            alert("Unknown role. Please contact the administrator.");
            return;
        }

        window.location.href = target;
    }

    document.addEventListener("submit", function (event) {
        var form = event.target;
        if (isLoginForm(form)) {
            event.preventDefault();
            event.stopPropagation();
            attemptLogin();
        }
    }, true);

    document.addEventListener("click", function (event) {
        var target = event.target;
        if (!target) return;
        if (!target.closest) return;
        var btn = target.closest("button");
        if (!btn) return;
        var type = "submit";
        if (btn.type) type = btn.type.toLowerCase();
        if (!(type === "submit")) return;

        var form = btn.form;
        if (!form) form = btn.closest("form");
        if (isLoginForm(form)) {
            event.preventDefault();
            event.stopPropagation();
            attemptLogin();
        }
    }, true);

    var loginFormEl = document.querySelector("form");
    if (isLoginForm(loginFormEl)) {
        loginFormEl.setAttribute("novalidate", "novalidate");
        loginFormEl.addEventListener("submit", function (event) {
            event.preventDefault();
            attemptLogin();
        });
    }

    // -----------------------------------------------------------------
    // DATA INIT
    // -----------------------------------------------------------------

    function defaultUsers() {
        return [
            {
                id: "1",
                name: "Administrator",
                email: "admin@gmail.com",
                password: "Admin123!",
                role: "admin",
                status: "Active"
            },
            {
                id: "2",
                name: "Hana",
                email: "hana@gmail.com",
                password: "Teacher123!",
                role: "teacher",
                status: "Active"
            },
            {
                id: "3",
                name: "Abel",
                email: "abel@gmail.com",
                password: "Student123!",
                role: "student",
                status: "Active"
            },
            {
                id: "4",
                name: "Meron",
                email: "meron@gmail.com",
                password: "Student123!",
                role: "student",
                status: "Active"
            }
        ];
    }

    function migrateSeedEmails() {
        var users = getData(KEYS.users);
        if (!users.length) return;

        var map = {
            "admin@example.com": "admin@gmail.com",
            "hana@example.com": "hana@gmail.com",
            "abel@example.com": "abel@gmail.com",
            "meron@example.com": "meron@gmail.com"
        };

        var changed = false;

        users.forEach(function (user) {
            var current = lower(user.email);
            if (map[current]) {
                var newEmail = map[current];
                var exists = false;
                users.forEach(function (other) {
                    if (!(other.id === user.id)) {
                        if (lower(other.email) === newEmail) {
                            exists = true;
                        }
                    }
                });
                if (!exists) {
                    user.email = newEmail;
                    changed = true;
                }
            }
        });

        if (changed) {
            saveData(KEYS.users, users);
            var currentSession = getSession();
            if (currentSession) {
                var freshUser = null;
                users.forEach(function (u) {
                    if (u.id === currentSession.id) freshUser = u;
                });
                if (freshUser) {
                    if (!(freshUser.email === currentSession.email)) {
                        currentSession.email = freshUser.email;
                        storageSet(KEYS.session, JSON.stringify(currentSession));
                    }
                }
            }
        }
    }

    function seedSamples() {
        var users = getData(KEYS.users);

        var teacher = null;
        users.forEach(function (u) {
            if (!teacher) {
                if (u.role === "teacher") teacher = u;
            }
        });
        if (!teacher) teacher = { id: "2", name: "Hana" };

        var student = null;
        users.forEach(function (u) {
            if (!student) {
                if (u.role === "student") {
                    if (u.name === "Abel") student = u;
                }
            }
        });
        if (!student) {
            users.forEach(function (u) {
                if (!student) {
                    if (u.role === "student") student = u;
                }
            });
        }

        if (getData(KEYS.courses).length === 0) {
            var webId = makeId();
            var programmingId = makeId();

            saveData(KEYS.courses, [
                {
                    id: webId,
                    title: "Web Development",
                    description: "Learn HTML, CSS and JavaScript.",
                    category: "Web Development",
                    teacherId: teacher.id,
                    teacherName: teacher.name,
                    status: "Pending"
                },
                {
                    id: programmingId,
                    title: "Programming",
                    description: "Develop coding and problem-solving skills.",
                    category: "Programming",
                    teacherId: teacher.id,
                    teacherName: teacher.name,
                    status: "Approved"
                }
            ]);

            if (student) {
                if (getData(KEYS.enrollments).length === 0) {
                    saveData(KEYS.enrollments, [
                        {
                            id: makeId(),
                            studentId: student.id,
                            studentName: student.name,
                            courseId: programmingId,
                            courseTitle: "Programming",
                            enrolledAt: Date.now()
                        }
                    ]);
                }
            }
        }

        if (getData(KEYS.materials).length === 0) {
            saveData(KEYS.materials, [
                {
                    id: makeId(),
                    title: "HTML Introduction",
                    type: "PDF",
                    fileName: "html-introduction.pdf",
                    fileData: "",
                    teacherId: teacher.id,
                    teacherName: teacher.name,
                    status: "Pending"
                },
                {
                    id: makeId(),
                    title: "CSS Basics",
                    type: "Notes",
                    fileName: "css-basics.txt",
                    fileData: "",
                    teacherId: teacher.id,
                    teacherName: teacher.name,
                    status: "Approved"
                }
            ]);
        }

        if (getData(KEYS.plans).length === 0) {
            saveData(KEYS.plans, [
                {
                    id: makeId(),
                    title: "Introduction to HTML",
                    description: "Learn the basic structure of an HTML page.",
                    week: "1",
                    teacherId: teacher.id,
                    teacherName: teacher.name,
                    status: "Pending"
                },
                {
                    id: makeId(),
                    title: "CSS Fundamentals",
                    description: "Style web pages with colors, fonts and layouts.",
                    week: "2",
                    teacherId: teacher.id,
                    teacherName: teacher.name,
                    status: "Approved"
                }
            ]);
        }

        if (getData(KEYS.quizzes).length === 0) {
            saveData(KEYS.quizzes, [
                {
                    id: makeId(),
                    question: "What does HTML stand for?",
                    options: [
                        "HyperText Markup Language",
                        "HighText Machine Language",
                        "Hyperlink Text Markup Language"
                    ],
                    answer: "HyperText Markup Language",
                    teacherId: teacher.id,
                    teacherName: teacher.name
                }
            ]);
        }

        var approvedPlan = null;
        getData(KEYS.plans).forEach(function (plan) {
            if (!approvedPlan) {
                if (plan.status === "Approved") approvedPlan = plan;
            }
        });

        if (student) {
            if (approvedPlan) {
                if (getData(KEYS.completions).length === 0) {
                    saveData(KEYS.completions, [
                        {
                            id: makeId(),
                            studentId: student.id,
                            studentName: student.name,
                            planId: approvedPlan.id,
                            planTitle: approvedPlan.title,
                            completedAt: Date.now()
                        }
                    ]);
                }
            }
        }
    }

    function initializeData() {
        if (storageGet(KEYS.users) === null) {
            saveData(KEYS.users, defaultUsers());
        } else {
            migrateSeedEmails();
        }

        var keysToCheck = [
            KEYS.courses,
            KEYS.materials,
            KEYS.plans,
            KEYS.quizzes,
            KEYS.enrollments,
            KEYS.completions,
            KEYS.results,
            KEYS.activity
        ];

        keysToCheck.forEach(function (key) {
            if (storageGet(key) === null) {
                saveData(key, []);
            }
        });

        if (storageGet(KEYS.version) === null) {
            seedSamples();
            storageSet(KEYS.version, "2");
            logActivity("System initialized with sample data.");
        }
    }

    try {
        initializeData();
    } catch (err) {
        console.error("Init error:", err);
    }

    // -----------------------------------------------------------------
    // LOGOUT AND INDEX LINKS
    // -----------------------------------------------------------------

    document.querySelectorAll("a").forEach(function (link) {
        var text = link.textContent.trim().toLowerCase();
        var href = link.getAttribute("href");

        if (text === "logout") {
            link.addEventListener("click", function () {
                var current = getSession();
                if (current) {
                    logActivity(current.name + " (" + current.role + ") logged out.");
                }
                storageRemove(KEYS.session);
            });
            if (href === "index.html") {
                link.setAttribute("href", "homepages.html");
            }
        } else if (href === "index.html") {
            link.setAttribute("href", "homepages.html");
        }
    });

    // -----------------------------------------------------------------
    // PAGE PROTECTION
    // -----------------------------------------------------------------

    var page = window.location.pathname.toLowerCase();
    var session = getSession();

    var requiredRole = "";

    if (page.indexOf("admin.html") >= 0) requiredRole = "admin";
    if (page.indexOf("teacher.html") >= 0) requiredRole = "teacher";
    if (page.indexOf("student.html") >= 0) requiredRole = "student";

    if (requiredRole) {
        if (!session) {
            alert("Please log in with the correct account.");
            window.location.href = "login.html";
            return;
        }
        if (!(session.role === requiredRole)) {
            alert("Please log in with the correct account.");
            window.location.href = "login.html";
            return;
        }

        var welcome = document.querySelector("h1");
        if (welcome) {
            if (session.name) {
                welcome.textContent = "Welcome, " + session.name + "!";
            }
        }

        var profile = document.querySelector(".profile");
        if (profile) {
            if (session.name) {
                profile.textContent = session.name;
            }
        }
    }

    // -----------------------------------------------------------------
    // ADMIN
    // -----------------------------------------------------------------

    function setupAdminButtons() {
        document.querySelectorAll("#users > button").forEach(function (button) {
            var label = button.textContent.trim().toLowerCase();
            button.style.width = "auto";
            button.style.marginRight = "8px";

            if (label === "add user") {
                button.addEventListener("click", function () {
                    addUser();
                });
            }
            if (label === "edit user") {
                button.addEventListener("click", function () {
                    editUser();
                });
            }
            if (label === "delete user") {
                button.addEventListener("click", function () {
                    deleteUser();
                });
            }
        });
    }

    function renderUsers() {
        var table = document.querySelector("#users table");
        if (!table) return;

        var users = getData(KEYS.users);
        table.innerHTML = "";

        var headerRow = document.createElement("tr");
        var headings = ["ID", "Name", "Email", "Role", "Status", "Actions"];
        headings.forEach(function (heading) {
            headerRow.appendChild(createElement("th", heading));
        });
        table.appendChild(headerRow);

        users.forEach(function (user, index) {
            var row = document.createElement("tr");

            row.appendChild(createElement("td", String(index + 1).padStart(2, "0")));
            row.appendChild(createElement("td", user.name));
            row.appendChild(createElement("td", user.email));
            row.appendChild(createElement("td", capitalize(user.role)));

            var statusValue = "Active";
            if (user.status) statusValue = user.status;
            row.appendChild(createElement("td", statusValue));

            var actionCell = document.createElement("td");

            var editBtn = createElement("button", "Edit", "small-btn");
            var toggleLabel = "Suspend";
            if (!(statusValue === "Active")) toggleLabel = "Activate";
            var toggleBtn = createElement("button", toggleLabel, "small-btn secondary-btn");
            var deleteBtn = createElement("button", "Delete", "small-btn danger-btn");

            styleSmall(editBtn);
            styleSmall(toggleBtn);
            styleSmall(deleteBtn);

            editBtn.addEventListener("click", function () {
                editUser(user);
            });
            toggleBtn.addEventListener("click", function () {
                toggleUserStatus(user);
            });
            deleteBtn.addEventListener("click", function () {
                deleteUser(user);
            });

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

        var rolePrompt = prompt("Enter role: student, teacher, or admin:");
        if (rolePrompt === null) return;
        var role = rolePrompt.trim().toLowerCase();
        var allowedRoles = ["student", "teacher", "admin"];
        if (allowedRoles.indexOf(role) < 0) {
            alert("Please enter student, teacher, or admin.");
            return;
        }

        var users = getData(KEYS.users);
        var exists = false;
        users.forEach(function (user) {
            if (lower(user.email) === emailTrim) exists = true;
        });
        if (exists) {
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
        var user = null;

        if (targetUser) {
            users.forEach(function (item) {
                if (item.id === targetUser.id) user = item;
            });
        } else {
            var email = prompt("Enter the email of the user you want to edit:");
            if (!email) return;
            users.forEach(function (item) {
                if (lower(item.email) === email.trim().toLowerCase()) user = item;
            });
        }

        if (!user) {
            alert("User not found.");
            return;
        }

        var name = prompt("Enter new name:", user.name);
        if (name === null) return;
        if (!name.trim()) {
            alert("Name cannot be empty.");
            return;
        }

        var newEmail = prompt("Enter new email:", user.email);
        if (newEmail === null) return;

        var emailTrim = newEmail.trim().toLowerCase();
        if (!isValidEmail(emailTrim)) {
            alert("Please enter a valid email address.");
            return;
        }

        var duplicate = false;
        users.forEach(function (item) {
            if (!(item.id === user.id)) {
                if (lower(item.email) === emailTrim) duplicate = true;
            }
        });
        if (duplicate) {
            alert("That email is already used by another account.");
            return;
        }

        var rolePrompt = prompt("Enter role: student, teacher, or admin:", user.role);
        if (rolePrompt === null) return;
        var role = rolePrompt.trim().toLowerCase();
        var allowedRoles = ["student", "teacher", "admin"];
        if (allowedRoles.indexOf(role) < 0) {
            alert("Invalid role.");
            return;
        }

        if (session) {
            if (user.id === session.id) {
                if (!(role === user.role)) {
                    alert("You cannot change your own role while logged in.");
                    return;
                }
            }
        }

        var password = prompt("Enter a new password, or leave blank to keep the old one:");
        if (password === null) return;
        if (password.length > 0) {
            if (password.length < 6) {
                alert("Password must be at least 6 characters.");
                return;
            }
        }

        user.name = name.trim();
        user.email = emailTrim;
        user.role = role;

        if (password.length > 0) {
            user.password = password;
        }

        saveData(KEYS.users, users);

        if (session) {
            if (user.id === session.id) {
                session.name = user.name;
                session.email = user.email;
                session.role = user.role;
                storageSet(KEYS.session, JSON.stringify(session));

                var welcome = document.querySelector("h1");
                if (welcome) welcome.textContent = "Welcome, " + user.name + "!";

                var profile = document.querySelector(".profile");
                if (profile) profile.textContent = user.name;
            }
        }

        logActivity("Admin updated user: " + user.email + ".");
        refreshAdmin();
        alert("User updated successfully.");
    }

    function toggleUserStatus(targetUser) {
        var users = getData(KEYS.users);
        var user = null;

        users.forEach(function (item) {
            if (item.id === targetUser.id) user = item;
        });

        if (!user) {
            alert("User not found.");
            return;
        }

        if (session) {
            if (user.id === session.id) {
                alert("You cannot change the status of the account you are using.");
                return;
            }
        }

        var currentStatus = "Active";
        if (user.status) currentStatus = user.status;

        if (currentStatus === "Active") user.status = "Suspended";
        else user.status = "Active";

        saveData(KEYS.users, users);
        logActivity("Admin set " + user.email + " status to " + user.status + ".");
        refreshAdmin();
        alert("User status changed to " + user.status + ".");
    }

    function deleteUser(targetUser) {
        var users = getData(KEYS.users);
        var user = null;

        if (targetUser) {
            users.forEach(function (item) {
                if (item.id === targetUser.id) user = item;
            });
        } else {
            var email = prompt("Enter the email of the user you want to delete:");
            if (!email) return;
            users.forEach(function (item) {
                if (lower(item.email) === email.trim().toLowerCase()) user = item;
            });
        }

        if (!user) {
            alert("User not found.");
            return;
        }

        if (session) {
            if (user.id === session.id) {
                alert("You cannot delete the account you are currently using.");
                return;
            }
        }

        if (!confirm("Are you sure you want to delete " + user.name + " (" + user.email + ")?")) {
            return;
        }

        var remaining = [];
        users.forEach(function (item) {
            if (!(item.id === user.id)) remaining.push(item);
        });
        saveData(KEYS.users, remaining);

        if (user.role === "teacher") {
            var teacherKeys = [KEYS.courses, KEYS.materials, KEYS.plans, KEYS.quizzes];
            teacherKeys.forEach(function (key) {
                var filtered = [];
                getData(key).forEach(function (item) {
                    if (!(item.teacherId === user.id)) filtered.push(item);
                });
                saveData(key, filtered);
            });
        }

        if (user.role === "student") {
            var eFiltered = [];
            getData(KEYS.enrollments).forEach(function (item) {
                if (!(item.studentId === user.id)) eFiltered.push(item);
            });
            saveData(KEYS.enrollments, eFiltered);

            var cFiltered = [];
            getData(KEYS.completions).forEach(function (item) {
                if (!(item.studentId === user.id)) cFiltered.push(item);
            });
            saveData(KEYS.completions, cFiltered);

            var rFiltered = [];
            getData(KEYS.results).forEach(function (item) {
                if (!(item.studentId === user.id)) rFiltered.push(item);
            });
            saveData(KEYS.results, rFiltered);
        }

        logActivity("Admin deleted user: " + user.email + ".");
        refreshAdmin();
        alert("User deleted successfully.");
    }

    function updateAdminStats() {
        if (!(requiredRole === "admin")) return;

        var users = getData(KEYS.users);
        var courses = getData(KEYS.courses);

        var totalStudents = 0;
        var totalTeachers = 0;
        users.forEach(function (user) {
            if (user.role === "student") totalStudents++;
            if (user.role === "teacher") totalTeachers++;
        });

        var activeCourses = 0;
        courses.forEach(function (course) {
            if (course.status === "Approved") activeCourses++;
        });

        document.querySelectorAll(".overview .stat-card").forEach(function (card) {
            var p = card.querySelector("p");
            var h3 = card.querySelector("h3");
            if (!p) return;
            if (!h3) return;

            var label = p.textContent.trim().toLowerCase();

            if (label.indexOf("student") >= 0) h3.textContent = totalStudents;
            else if (label.indexOf("teacher") >= 0) h3.textContent = totalTeachers;
            else if (label.indexOf("active") >= 0) h3.textContent = activeCourses;
            else if (label.indexOf("course") >= 0) h3.textContent = courses.length;
        });
    }

    function renderApprovals() {
        if (!(requiredRole === "admin")) return;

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
            { key: KEYS.courses, label: "Courses", empty: "No courses submitted yet." },
            { key: KEYS.materials, label: "Learning Materials", empty: "No learning materials submitted yet." },
            { key: KEYS.plans, label: "Learning Plans", empty: "No learning plans submitted yet." }
        ];

        groups.forEach(function (group) {
            area.appendChild(createElement("h3", group.label));

            var items = getData(group.key);
            var wrapper = createElement("div", undefined, "table-wrapper");
            var table = document.createElement("table");

            var head = document.createElement("tr");
            var cols = ["Title", "Teacher", "Status", "Action"];
            cols.forEach(function (heading) {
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

                    var titleText = textOr(item.title, "Untitled");

                    if (group.key === KEYS.materials) {
                        titleText += " (" + textOr(item.type, "Material") + ")";
                    }
                    if (group.key === KEYS.plans) {
                        titleText += " - Week " + textOr(item.week, "?");
                    }

                    row.appendChild(createElement("td", titleText));
                    row.appendChild(createElement("td", textOr(item.teacherName, "Teacher")));
                    row.appendChild(createElement("td", textOr(item.status, "Pending")));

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
            message = "Course: " + textOr(item.title, "Untitled") +
                "\nTeacher: " + textOr(item.teacherName, "Teacher") +
                "\nCategory: " + textOr(item.category, "General") +
                "\nStatus: " + textOr(item.status, "Pending") +
                "\nDescription: " + textOr(item.description, "");
        } else if (key === KEYS.materials) {
            message = "Material: " + textOr(item.title, "Untitled") +
                "\nType: " + textOr(item.type, "Material") +
                "\nTeacher: " + textOr(item.teacherName, "Teacher") +
                "\nStatus: " + textOr(item.status, "Pending") +
                "\nFile: " + textOr(item.fileName, "(none)");
        } else if (key === KEYS.plans) {
            message = "Learning Plan: " + textOr(item.title, "Untitled") +
                "\nWeek: " + textOr(item.week, "?") +
                "\nTeacher: " + textOr(item.teacherName, "Teacher") +
                "\nStatus: " + textOr(item.status, "Pending") +
                "\nDescription: " + textOr(item.description, "");
        }

        alert(message);
    }

    function setSubmissionStatus(key, id, status) {
        var items = getData(key);
        var item = null;

        items.forEach(function (entry) {
            if (entry.id === id) item = entry;
        });

        if (!item) {
            alert("Submission not found.");
            return;
        }

        item.status = status;
        saveData(key, items);
        logActivity("Admin " + status.toLowerCase() + " " + textOr(item.title, "submission") + ".");
        refreshAdmin();
        alert("Submission " + status.toLowerCase() + " successfully.");
    }

    function deleteAdminSubmission(key, id) {
        var items = getData(key);
        var item = null;

        items.forEach(function (entry) {
            if (entry.id === id) item = entry;
        });

        if (!item) {
            alert("Submission not found.");
            return;
        }

        if (!confirm("Delete this submission?")) return;

        var remaining = [];
        items.forEach(function (entry) {
            if (!(entry.id === id)) remaining.push(entry);
        });
        saveData(key, remaining);

        if (key === KEYS.courses) {
            var eFiltered = [];
            getData(KEYS.enrollments).forEach(function (entry) {
                if (!(entry.courseId === id)) eFiltered.push(entry);
            });
            saveData(KEYS.enrollments, eFiltered);
        }

        if (key === KEYS.plans) {
            var cFiltered = [];
            getData(KEYS.completions).forEach(function (entry) {
                if (!(entry.planId === id)) cFiltered.push(entry);
            });
            saveData(KEYS.completions, cFiltered);
        }

        logActivity("Admin deleted " + textOr(item.title, "submission") + ".");
        refreshAdmin();
        alert("Submission deleted.");
    }

    function renderMonitor() {
        if (!(requiredRole === "admin")) return;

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
        var cols = ["Time", "Activity"];
        cols.forEach(function (heading) {
            head.appendChild(createElement("th", heading));
        });
        table.appendChild(head);

        var limited = activity.slice(0, 30);
        limited.forEach(function (entry) {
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

    // -----------------------------------------------------------------
    // TEACHER
    // -----------------------------------------------------------------

    function teacherCanUseForms() {
        if (!(requiredRole === "teacher")) return false;
        if (!session) return false;
        return true;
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

                if (!title) { alert("Please enter a course title."); return; }
                if (!description) { alert("Please enter a course description."); return; }
                if (!category) { alert("Please select a category."); return; }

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
                var file = null;
                if (fileInput) {
                    if (fileInput.files.length > 0) file = fileInput.files[0];
                }

                if (!title) { alert("Please enter a material title."); return; }
                if (!type) { alert("Please choose a material type."); return; }
                if (!file) { alert("Please select a file."); return; }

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

                if (!title) { alert("Please enter a lesson title."); return; }
                if (!description) { alert("Please enter a lesson description."); return; }
                if (!week) { alert("Please enter a week number."); return; }
                if (!/^\d+$/.test(week)) { alert("Week must be a positive number."); return; }
                if (Number(week) <= 0) { alert("Week must be a positive number."); return; }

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

                if (!question) { alert("Please enter a question."); return; }
                if (!optionA) { alert("Please enter option A."); return; }
                if (!optionB) { alert("Please enter option B."); return; }
                if (!optionC) { alert("Please enter option C."); return; }

                var answerText = optionA;
                if (answerChoice === "Option B") answerText = optionB;
                if (answerChoice === "Option C") answerText = optionC;

                var quizzes = getData(KEYS.quizzes);
                quizzes.push({
                    id: makeId(),
                    question: question,
                    options: [optionA, optionB, optionC],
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
            var main = document.querySelector("main");
            if (!main) main = document.body;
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

            var items = [];
            getData(group.key).forEach(function (item) {
                if (item.teacherId === session.id) items.push(item);
            });

            if (items.length === 0) {
                area.appendChild(createElement("p", "No submissions yet."));
                return;
            }

            items.forEach(function (item) {
                var row = document.createElement("div");
                row.style.margin = "8px 0";

                var label = "Untitled";
                if (item.title) label = item.title;
                else if (item.question) label = item.question;

                if (group.key === KEYS.materials) {
                    label += " (" + textOr(item.type, "Material") + ")";
                }
                if (group.key === KEYS.plans) {
                    label += " - Week " + textOr(item.week, "?");
                }
                if (group.key === KEYS.quizzes) {
                    label += " (Quiz)";
                }

                var statusText = "";
                if (item.status) statusText = " - " + item.status;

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
        var item = null;

        items.forEach(function (entry) {
            if (entry.id === id) {
                if (entry.teacherId === session.id) item = entry;
            }
        });

        if (!item) {
            alert("Submission not found.");
            return;
        }

        if (key === KEYS.courses) {
            var title = prompt("Enter the updated course title:", item.title);
            if (title === null) return;
            if (!title.trim()) { alert("Title cannot be empty."); return; }

            var description = prompt("Enter the updated description:", textOr(item.description, ""));
            if (description === null) return;
            if (!description.trim()) { alert("Description cannot be empty."); return; }

            var category = prompt("Enter the updated category:", textOr(item.category, ""));
            if (category === null) return;
            if (!category.trim()) { alert("Category cannot be empty."); return; }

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
            if (!mTitle.trim()) { alert("Title cannot be empty."); return; }

            var mType = prompt("Enter the material type (PDF, Notes, Video Link):", textOr(item.type, "PDF"));
            if (mType === null) return;
            if (!mType.trim()) { alert("Type cannot be empty."); return; }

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
                    var file = null;
                    if (fileInput.files.length > 0) file = fileInput.files[0];
                    if (!file) return;

                    if (file.size > 1500000) {
                        alert("Please select a file smaller than 1.5 MB.");
                        return;
                    }

                    var reader = new FileReader();
                    reader.onload = function () {
                        var latest = getData(key);
                        var target = null;
                        latest.forEach(function (entry) {
                            if (entry.id === item.id) {
                                if (entry.teacherId === session.id) target = entry;
                            }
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

        if (key === KEYS.plans) {
            var pTitle = prompt("Enter the updated lesson title:", item.title);
            if (pTitle === null) return;
            if (!pTitle.trim()) { alert("Title cannot be empty."); return; }

            var pDescription = prompt("Enter the updated lesson description:", textOr(item.description, ""));
            if (pDescription === null) return;
            if (!pDescription.trim()) { alert("Description cannot be empty."); return; }

            var pWeek = prompt("Enter the updated week number:", textOr(item.week, ""));
            if (pWeek === null) return;
            if (!/^\d+$/.test(pWeek.trim())) { alert("Week must be a positive number."); return; }
            if (Number(pWeek) <= 0) { alert("Week must be a positive number."); return; }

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
            if (!question.trim()) { alert("Question cannot be empty."); return; }

            var opts = [];
            if (Array.isArray(item.options)) opts = item.options;

            var optA = "";
            if (opts[0]) optA = opts[0];
            var optionA = prompt("Option A:", optA);
            if (optionA === null) return;
            if (!optionA.trim()) { alert("Option A cannot be empty."); return; }

            var optB = "";
            if (opts[1]) optB = opts[1];
            var optionB = prompt("Option B:", optB);
            if (optionB === null) return;
            if (!optionB.trim()) { alert("Option B cannot be empty."); return; }

            var optC = "";
            if (opts[2]) optC = opts[2];
            var optionC = prompt("Option C:", optC);
            if (optionC === null) return;
            if (!optionC.trim()) { alert("Option C cannot be empty."); return; }

            var defaultAnswer = optionA;
            if (item.answer) defaultAnswer = item.answer;
            var answer = prompt("Enter the correct answer (must match one of the options):", defaultAnswer);
            if (answer === null) return;

            var optionsList = [optionA.trim(), optionB.trim(), optionC.trim()];
            var match = null;
            optionsList.forEach(function (option) {
                if (!match) {
                    if (lower(option) === answer.trim().toLowerCase()) match = option;
                }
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
        var item = null;

        items.forEach(function (entry) {
            if (entry.id === id) {
                if (entry.teacherId === session.id) item = entry;
            }
        });

        if (!item) {
            alert("Submission not found.");
            return;
        }

        if (!confirm("Delete this submission?")) return;

        var remaining = [];
        items.forEach(function (entry) {
            if (!(entry.id === id)) remaining.push(entry);
        });
        saveData(key, remaining);

        if (key === KEYS.courses) {
            var eFiltered = [];
            getData(KEYS.enrollments).forEach(function (entry) {
                if (!(entry.courseId === id)) eFiltered.push(entry);
            });
            saveData(KEYS.enrollments, eFiltered);
        }

        if (key === KEYS.plans) {
            var cFiltered = [];
            getData(KEYS.completions).forEach(function (entry) {
                if (!(entry.planId === id)) cFiltered.push(entry);
            });
            saveData(KEYS.completions, cFiltered);
        }

        if (key === KEYS.quizzes) {
            var rFiltered = [];
            getData(KEYS.results).forEach(function (entry) {
                if (!(entry.quizId === id)) rFiltered.push(entry);
            });
            saveData(KEYS.results, rFiltered);
        }

        renderTeacherSubmissions();
        logActivity("Teacher " + session.name + " deleted submission: " + textOr(item.title, textOr(item.question, "item")) + ".");
        alert("Submission deleted.");
    }

    function renderTeacherResults() {
        if (!(requiredRole === "teacher")) return;
        if (!session) return;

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

        var quizzes = [];
        getData(KEYS.quizzes).forEach(function (quiz) {
            if (quiz.teacherId === session.id) quizzes.push(quiz);
        });

        var quizIds = {};
        var quizMap = {};
        quizzes.forEach(function (quiz) {
            quizIds[quiz.id] = true;
            quizMap[quiz.id] = quiz;
        });

        var results = [];
        getData(KEYS.results).forEach(function (result) {
            if (quizIds[result.quizId]) results.push(result);
        });

        var groups = {};
        results.forEach(function (result) {
            var key = result.studentId + "|" + result.quizId;
            if (!groups[key]) {
                groups[key] = {
                    studentName: textOr(result.studentName, "Student"),
                    quizId: result.quizId,
                    correct: 0,
                    total: 0
                };
            }
            groups[key].total++;
            if (result.correct) groups[key].correct++;
        });

        var rows = [];
        Object.keys(groups).forEach(function (k) {
            rows.push(groups[k]);
        });

        if (rows.length === 0) {
            var emptyRow = document.createElement("tr");
            var emptyCell = createElement("td", "No quiz results yet.");
            emptyCell.colSpan = 4;
            emptyRow.appendChild(emptyCell);
            tbody.appendChild(emptyRow);
            return;
        }

        rows.forEach(function (group) {
            var percent = 0;
            if (group.total > 0) {
                percent = Math.round((group.correct / group.total) * 100);
            }
            var quiz = quizMap[group.quizId];

            var row = document.createElement("tr");
            row.appendChild(createElement("td", group.studentName));

            var quizTitle = "Quiz";
            if (quiz) quizTitle = quiz.question;
            row.appendChild(createElement("td", quizTitle));

            row.appendChild(createElement("td", percent + "%"));

            var statusText = "Needs Improvement";
            if (percent >= 50) statusText = "Passed";
            row.appendChild(createElement("td", statusText));

            tbody.appendChild(row);
        });
    }

    function updateTeacherStats() {
        if (!(requiredRole === "teacher")) return;
        if (!session) return;

        var cards = document.querySelectorAll("#dashboard .card");
        if (!cards.length) return;

        var courses = [];
        getData(KEYS.courses).forEach(function (course) {
            if (course.teacherId === session.id) courses.push(course);
        });

        var quizzes = [];
        getData(KEYS.quizzes).forEach(function (quiz) {
            if (quiz.teacherId === session.id) quizzes.push(quiz);
        });

        var approvedCourseIds = {};
        courses.forEach(function (course) {
            if (course.status === "Approved") approvedCourseIds[course.id] = true;
        });

        var studentIds = {};
        getData(KEYS.enrollments).forEach(function (enrollment) {
            if (approvedCourseIds[enrollment.courseId]) {
                studentIds[enrollment.studentId] = true;
            }
        });

        var studentCount = Object.keys(studentIds).length;

        cards.forEach(function (card) {
            var h3 = card.querySelector("h3");
            var p = card.querySelector("p");
            if (!h3) return;
            if (!p) return;

            var title = h3.textContent.trim().toLowerCase();

            if (title.indexOf("course") >= 0) p.textContent = courses.length;
            else if (title.indexOf("student") >= 0) p.textContent = studentCount;
            else if (title.indexOf("quiz") >= 0) p.textContent = quizzes.length;
        });
    }

    if (teacherCanUseForms()) {
        setupTeacherForms();
        renderTeacherSubmissions();
        renderTeacherResults();
        updateTeacherStats();
    }

    // -----------------------------------------------------------------
    // STUDENT
    // -----------------------------------------------------------------

    function renderStudentContent() {
        if (!(requiredRole === "student")) return;
        if (!session) return;

        renderStudentCourses();
        renderStudentMaterials();
        renderStudentPlans();
        renderStudentQuizzes();
        renderMyCourses();
        updateStudentStats();
    }

    function renderStudentCourses() {
        var section = document.getElementById("courses");
        if (!section) return;

        section.querySelectorAll(".course-card, .no-course-msg").forEach(function (element) {
            element.remove();
        });

        var courses = [];
        getData(KEYS.courses).forEach(function (course) {
            if (course.status === "Approved") courses.push(course);
        });

        if (courses.length === 0) {
            section.appendChild(createElement("p", "No approved courses are available yet.", "no-course-msg"));
            return;
        }

        var enrollments = getData(KEYS.enrollments);

        courses.forEach(function (course) {
            var card = createElement("div", undefined, "course-card");

            card.appendChild(createElement("h3", course.title));
            card.appendChild(createElement("p", textOr(course.description, "")));
            card.appendChild(createElement("p", "Category: " + textOr(course.category, "General")));

            var already = false;
            enrollments.forEach(function (enrollment) {
                if (enrollment.studentId === session.id) {
                    if (enrollment.courseId === course.id) already = true;
                }
            });

            var enrollBtn = createElement("button", "Enroll Now");
            if (already) {
                enrollBtn.textContent = "Enrolled";
                enrollBtn.disabled = true;
            }
            enrollBtn.style.width = "auto";

            enrollBtn.addEventListener("click", function () {
                if (already) return;
                enrollInCourse(course);
            });

            card.appendChild(enrollBtn);
            section.appendChild(card);
        });
    }

    function enrollInCourse(course) {
        var enrollments = getData(KEYS.enrollments);

        var already = false;
        enrollments.forEach(function (enrollment) {
            if (enrollment.studentId === session.id) {
                if (enrollment.courseId === course.id) already = true;
            }
        });

        if (already) {
            alert("You are already enrolled in this course.");
            return;
        }

        enrollments.push({
            id: makeId(),
            studentId: session.id,
            studentName: session.name,
            courseId: course.id,
            courseTitle: course.title,
            enrolledAt: Date.now()
        });

        saveData(KEYS.enrollments, enrollments);
        logActivity("Student " + session.name + " enrolled in course: " + course.title + ".");
        alert("You have enrolled in " + course.title + ".");

        renderStudentCourses();
        renderMyCourses();
        updateStudentStats();
    }

    function renderStudentMaterials() {
        var section = document.getElementById("materials");
        if (!section) return;

        var list = section.querySelector("ul");
        if (!list) {
            list = document.createElement("ul");
            section.appendChild(list);
        }

        list.innerHTML = "";

        var materials = [];
        getData(KEYS.materials).forEach(function (material) {
            if (material.status === "Approved") materials.push(material);
        });

        if (materials.length === 0) {
            list.appendChild(createElement("li", "No approved learning materials are available yet."));
            return;
        }

        materials.forEach(function (material) {
            var item = document.createElement("li");
            item.appendChild(document.createTextNode(
                textOr(material.title, "Material") + " (" + textOr(material.type, "Material") + ") "
            ));

            if (material.fileData) {
                var link = createElement("a", "Download " + textOr(material.fileName, "file"));
                link.href = material.fileData;
                link.download = textOr(material.fileName, "material");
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

        var plans = [];
        getData(KEYS.plans).forEach(function (plan) {
            if (plan.status === "Approved") plans.push(plan);
        });

        if (plans.length === 0) {
            list.appendChild(createElement("li", "No approved learning plans are available yet."));
            return;
        }

        var completions = getData(KEYS.completions);

        plans.forEach(function (plan) {
            var item = document.createElement("li");
            var done = false;
            completions.forEach(function (completion) {
                if (completion.studentId === session.id) {
                    if (completion.planId === plan.id) done = true;
                }
            });

            item.appendChild(document.createTextNode(
                textOr(plan.title, "Lesson") + " - Week " + textOr(plan.week, "?") +
                ": " + textOr(plan.description, "") + " "
            ));

            var button = createElement("button", "Mark Completed");
            if (done) button.textContent = "Completed";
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
            var filtered = [];
            completions.forEach(function (completion) {
                var remove = false;
                if (completion.studentId === session.id) {
                    if (completion.planId === plan.id) remove = true;
                }
                if (!remove) filtered.push(completion);
            });
            saveData(KEYS.completions, filtered);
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
            card.appendChild(createElement("h3", textOr(quiz.question, "Quiz")));

            var options = [];
            if (Array.isArray(quiz.options)) options = quiz.options;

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
                var selected = card.querySelector('input[name="quiz-' + quiz.id + '"]:checked');

                if (!selected) {
                    alert("Please select an answer.");
                    return;
                }

                var correct = false;
                if (lower(selected.value) === lower(quiz.answer)) correct = true;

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

                var outcome = "incorrectly";
                if (correct) outcome = "correctly";
                logActivity("Student " + session.name + " answered quiz '" + textOr(quiz.question, "Quiz") + "' " + outcome + ".");

                if (correct) alert("Correct answer!");
                else alert("Incorrect. Try again.");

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

        var enrollments = [];
        getData(KEYS.enrollments).forEach(function (enrollment) {
            if (enrollment.studentId === session.id) enrollments.push(enrollment);
        });

        if (enrollments.length === 0) {
            list.appendChild(createElement("li", "You have not enrolled in any course yet."));
            return;
        }

        enrollments.forEach(function (enrollment) {
            list.appendChild(createElement("li", textOr(enrollment.courseTitle, "Course") + " - In Progress"));
        });
    }

    function updateStudentStats() {
        if (!(requiredRole === "student")) return;
        if (!session) return;

        var cards = document.querySelectorAll("#dashboard .card");
        if (!cards.length) return;

        var enrollments = [];
        getData(KEYS.enrollments).forEach(function (enrollment) {
            if (enrollment.studentId === session.id) enrollments.push(enrollment);
        });

        var completions = [];
        getData(KEYS.completions).forEach(function (completion) {
            if (completion.studentId === session.id) completions.push(completion);
        });

        var results = [];
        getData(KEYS.results).forEach(function (result) {
            if (result.studentId === session.id) results.push(result);
        });

        var total = results.length;
        var correct = 0;
        results.forEach(function (result) {
            if (result.correct) correct++;
        });

        var percent = 0;
        if (total > 0) {
            percent = Math.round((correct / total) * 100);
        }

        cards.forEach(function (card) {
            var h3 = card.querySelector("h3");
            var p = card.querySelector("p");
            if (!h3) return;
            if (!p) return;

            var title = h3.textContent.trim().toLowerCase();

            if (title.indexOf("enrolled") >= 0) p.textContent = enrollments.length;
            else if (title.indexOf("completed") >= 0) p.textContent = completions.length;
            else if (title.indexOf("quiz") >= 0) p.textContent = percent + "%";
        });
    }

    if (requiredRole === "student") {
        renderStudentContent();
    }
});