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
