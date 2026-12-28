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
