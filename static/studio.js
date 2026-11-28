
document.addEventListener("DOMContentLoaded", function () {

    const panels = document.querySelectorAll(".wizard-panel");
    const progressSteps = document.querySelectorAll(".progress-step");
    const studioForm = document.getElementById("studioForm");
    const generateButton = document.getElementById("generateMenu");

    let currentStep = 0;

    function showStep(step) {
        panels.forEach((panel, index) => {
            panel.hidden = index !== step;
            panel.classList.toggle("active", index === step);
        });

        progressSteps.forEach((progress, index) => {
            progress.classList.toggle("active", index <= step);
        });

        currentStep = step;
    }

    function validateStep(step) {
        const panel = panels[step];
        if (!panel) return true;

        const requiredFields = panel.querySelectorAll("[required]");

        for (const field of requiredFields) {
            if (!field.checkValidity()) {
                field.reportValidity();
                field.focus();
                return false;
            }
        }

        return true;
    }

    function getValue(id) {
        return document.getElementById(id)?.value?.trim() || "";
    }

    function getSelectedValues(name) {
        return Array.from(
            document.querySelectorAll(`input[name="${name}"]:checked`)
        ).map(input => input.value);
    }

    function getPreferences() {
        return {
            restaurantName: getValue("restaurantName"),
            restaurantType: getValue("restaurantType"),
            cuisine: getValue("cuisine"),
            location: getValue("restaurantLocation"),
            targetAudience: getValue("targetAudience"),
            description: getValue("restaurantDescription"),

            menuType: getValue("menuType"),
            categories: getSelectedValues("categories"),
            dishCount: getValue("dishCount"),
            priceRange: getValue("priceRange"),
            dietaryPreference: getValue("dietaryPreference"),
            menuInstructions: getValue("menuInstructions"),

            theme: document.querySelector(
                'input[name="menuTheme"]:checked'
            )?.value || "Cherry Editorial",

            themeInstructions: getValue("themeInstructions"),
            descriptionTone: getValue("descriptionTone")
        };
    }

    function updateReview() {
        const p = getPreferences();

        const review = {
            reviewRestaurant: p.restaurantName || "Your restaurant",
            reviewBusiness: `${p.restaurantType} · ${p.cuisine}`,
            reviewLocation: p.location,
            reviewAudience: p.targetAudience
                ? `Target audience: ${p.targetAudience}` : "",
            reviewDescription: p.description,
            reviewMenuType: `Menu type: ${p.menuType}`,
            reviewDishCount: `Number of dishes: ${p.dishCount}`,
            reviewCategories: `Categories: ${p.categories.join(", ") || "Not selected"}`,
            reviewPrice: `Price range: ${p.priceRange}`,
            reviewDiet: `Dietary preference: ${p.dietaryPreference}`,
            reviewInstructions: p.menuInstructions,
            reviewTheme: p.theme,
            reviewThemeInstructions: p.themeInstructions,
            reviewTone: `Description tone: ${p.descriptionTone}`
        };

        Object.entries(review).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value || "";
        });
    }

    document.querySelectorAll(".next-button").forEach(button => {
        button.addEventListener("click", function () {
            if (!validateStep(currentStep)) return;

            const nextStep = Number(button.dataset.next) - 1;

            if (nextStep >= 0 && nextStep < panels.length) {
                if (nextStep === 3) {
                    updateReview();
                }

                showStep(nextStep);
            }
        });
    });

    document.querySelectorAll(".back-button").forEach(button => {
        button.addEventListener("click", function () {
            const previousStep = Number(button.dataset.back) - 1;

            if (previousStep >= 0 && previousStep < panels.length) {
                showStep(previousStep);
            }
        });
    });

    if (studioForm) {
        studioForm.addEventListener("submit", function (event) {
            event.preventDefault();
        });
    }

    if (generateButton) {
        generateButton.addEventListener("click", async function () {

            if (!validateStep(currentStep)) return;

            const preferences = getPreferences();

            if (!preferences.categories.length) {
                alert("Please select at least one menu category.");
                return;
            }

            generateButton.disabled = true;
            generateButton.textContent = "Creating your menu...";

            try {
                const response = await fetch("/api/generate-menu", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(preferences)
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.error || "Menu generation failed."
                    );
                }

                sessionStorage.setItem(
                    "dineDesignPreferences",
                    JSON.stringify(preferences)
                );

                sessionStorage.setItem(
                    "dineDesignMenu",
                    JSON.stringify(result.menu)
                );

                sessionStorage.setItem(
                    "dineDesignTheme",
                    preferences.theme
                );

                window.location.href = "/editor";

            } catch (error) {
                console.error("Menu generation error:", error);

                alert(error.message || "Something went wrong. Please try again.");

                generateButton.disabled = false;
                generateButton.innerHTML = "✦ Generate My Menu";
            }
        });
    }

    showStep(0);

});
