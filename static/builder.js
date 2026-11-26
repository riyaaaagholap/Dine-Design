
const dishList = document.getElementById("dishList");
const dishCount = document.getElementById("dishCount");
const menuForm = document.getElementById("menuForm");

function updateDishCount() {
    const count = dishList.querySelectorAll(".dish-entry").length;
    dishCount.textContent = `${count} ${count === 1 ? "dish" : "dishes"}`;
}

function addDish() {
    const dish = document.createElement("div");
    dish.className = "dish-entry";

    dish.innerHTML = `
        <div class="form-row">
            <div class="form-group">
                <label>Dish name</label>
                <input type="text" class="dish-name" placeholder="e.g. Margherita Pizza">
            </div>
            <div class="form-group">
                <label>Price (₹)</label>
                <input type="number" class="dish-price" placeholder="380" min="0">
            </div>
        </div>

        <div class="form-row">
            <div class="form-group">
                <label>Category</label>
                <select class="dish-category">
                    <option value="">Select category</option>
                    <option>Starters</option>
                    <option>Main Course</option>
                    <option>Pizza</option>
                    <option>Pasta</option>
                    <option>Beverages</option>
                    <option>Desserts</option>
                    <option>Other</option>
                </select>
            </div>
            <div class="form-group">
                <label>Ingredients (Optional)</label>
                <input type="text" class="dish-ingredients" placeholder="e.g. Cheese, tomatoes">
            </div>
        </div>

        <div class="form-group">
            <label>Dish description</label>
            <textarea class="dish-description" placeholder="Your AI-generated description will appear here..."></textarea>
            <button type="button" class="ai-button" onclick="generateDescription(this)">
                ✦ Generate with AI
            </button>
        </div>

        <button type="button" class="remove-dish" onclick="removeDish(this)">
            Remove dish −
        </button>
    `;

    dishList.appendChild(dish);
    updateDishCount();
}

function removeDish(button) {
    const entries = dishList.querySelectorAll(".dish-entry");

    if (entries.length <= 1) {
        alert("Keep at least one dish entry in your menu.");
        return;
    }

    button.closest(".dish-entry").remove();
    updateDishCount();
}

async function generateDescription(button) {
    const dish = button.closest(".dish-entry");

    const name = dish.querySelector(".dish-name").value.trim();
    const ingredients = dish.querySelector(".dish-ingredients").value.trim();
    const category = dish.querySelector(".dish-category").value;

    if (!name) {
        alert("Please enter the dish name first.");
        return;
    }

    button.disabled = true;
    button.textContent = "Generating...";

    try {
        const response = await fetch("/api/generate-description", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                ingredients,
                category
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Description generation failed.");
        }

        dish.querySelector(".dish-description").value = data.description;

    } catch (error) {
        alert(error.message || "Could not generate description. Please try again.");
    } finally {
        button.disabled = false;
        button.textContent = "✦ Generate with AI";
    }
}

menuForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const restaurantName = document.getElementById("restaurantName").value.trim();
    const cuisine = document.getElementById("cuisine").value;
    const restaurantType = document.getElementById("restaurantType").value;
    const tagline = document.getElementById("tagline").value.trim();
    const menuStyle = document.getElementById("menuStyle").value;

    const dishes = [];

    document.querySelectorAll(".dish-entry").forEach(entry => {
        const name = entry.querySelector(".dish-name").value.trim();
        const price = entry.querySelector(".dish-price").value;
        const category = entry.querySelector(".dish-category").value;
        const ingredients = entry.querySelector(".dish-ingredients").value.trim();
        const description = entry.querySelector(".dish-description").value.trim();

        if (name && price && category) {
            dishes.push({
                name,
                price,
                category,
                ingredients,
                description
            });
        }
    });

    if (dishes.length === 0) {
        alert("Please add at least one complete dish with its name, price and category.");
        return;
    }

    const menuData = {
        restaurantName,
        cuisine,
        restaurantType,
        tagline,
        menuStyle,
        dishes
    };

    sessionStorage.setItem("dineDesignMenu", JSON.stringify(menuData));

    window.location.href = "/preview";
});

updateDishCount();
