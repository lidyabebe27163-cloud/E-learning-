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

        var newEmail = prompt("Enter new email:", user.email);
        if (newEmail === null) return;

        var emailTrim = newEmail.trim().toLowerCase();

        if (!isValidEmail(emailTrim)) {
            alert("Please enter a valid email address.");
            return;
        }
