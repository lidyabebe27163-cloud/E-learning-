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
        
