console.log("E-Learning System is ready!");
if (window.location.pathname.endsWith("teacher.html")) {

    const courseForm = document.querySelector("#create-course form");

    if (courseForm) {
        courseForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const courses = JSON.parse(localStorage.getItem("courses")  "[]");

            courses.push({
                title: document.getElementById("course-title").value,
                description: document.getElementById("description").value,
                category: document.getElementById("category").value
            });

            localStorage.setItem("courses", JSON.stringify(courses));

            alert("Course created successfully!");
            courseForm.reset();
        });
    }

    const materialForm = document.querySelector("#materials form");

    if (materialForm) {
        materialForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const file = document.getElementById("material-file").files[0];
            const title = document.getElementById("material-title").value;

            if (!file  !title) {
                alert("Please complete the material information.");
                return;
            }

            const materials = JSON.parse(localStorage.getItem("materials")  "[]");

            materials.push({
                title: title,
                type: document.getElementById("material-type").value,
                fileName: file.name
            });

            localStorage.setItem("materials", JSON.stringify(materials));

            alert("Material information saved!");
            materialForm.reset();
        });
    }

    const planForm = document.querySelector("#plans form");

    if (planForm) {
        planForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const plans = JSON.parse(localStorage.getItem("plans")  "[]");

            plans.push({
                title: document.getElementById("lesson-title").value,
                description: document.getElementById("lesson-description").value,
                week: document.getElementById("lesson-week").value
            });

            localStorage.setItem("plans", JSON.stringify(plans));

            alert("Learning plan added!");
            planForm.reset();
        });
    }

    const quizForm = document.querySelector("#quizzes form");

    if (quizForm) {
        quizForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const quizzes = JSON.parse(localStorage.getItem("quizzes") || "[]");

            quizzes.push({
                question: document.getElementById("question").value,
                optionA: document.getElementById("option-a").value,
                optionB: document.getElementById("option-b").value,
                optionC: document.getElementById("option-c").value,
                answer: document.getElementById("correct-answer").value
            });

            localStorage.setItem("quizzes", JSON.stringify(quizzes));

            alert("Quiz question added!");
            quizForm.reset();
        });
    }
}

if (window.location.pathname.endsWith("student.html")) {

    const courses = JSON.parse(localStorage.getItem("courses")  "[]");
    const materials = JSON.parse(localStorage.getItem("materials")  "[]");
    const plans = JSON.parse(localStorage.getItem("plans")  "[]");
    const quizzes = JSON.parse(localStorage.getItem("quizzes")  "[]");

    const courseSection = document.querySelector("#browse-courses");

    if (courseSection) {
        courses.forEach(function(course) {
            const item = document.createElement("div");

            item.className = "course-card";
            item.innerHTML = `
                <h3>${course.title}</h3>
                <p>${course.description}</p>
                <p>${course.category}</p>
            `;

            courseSection.appendChild(item);
        });
    }

    const materialSection = document.querySelector("#materials");

    if (materialSection) {
        materials.forEach(function(material) {
            const item = document.createElement("p");
            item.textContent = material.title + " - " + material.type;
            materialSection.appendChild(item);
        });
    }

    const planSection = document.querySelector("#plans");

    if (planSection) {
        plans.forEach(function(plan) {
            const item = document.createElement("p");
            item.textContent = "Week " + plan.week + ": " + plan.title;
            planSection.appendChild(item);
        });
    }

    const quizSection = document.querySelector("#quizzes");

    if (quizSection) {
        quizzes.forEach(function(quiz) {
            const item = document.createElement("div");

            item.innerHTML = `
                <h3>${quiz.question}</h3>
                <p>A. ${quiz.optionA}</p>
                <p>B. ${quiz.optionB}</p>
                <p>C. ${quiz.optionC}</p>
            `;

            quizSection.appendChild(item);
        });
    }
}