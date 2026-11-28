
const savedMenu = sessionStorage.getItem("dineDesignMenu");

const restaurantElement = document.getElementById("menuRestaurant");
const cuisineElement = document.getElementById("menuCuisine");
const taglineElement = document.getElementById("menuTagline");
const contentElement = document.getElementById("menuContent");

if (!savedMenu) {
    alert("No menu found. Please create your menu first.");
    window.location.href = "/builder";
} else {
    const menu = JSON.parse(savedMenu);

    restaurantElement.textContent = menu.restaurantName;
    cuisineElement.textContent = menu.cuisine.toUpperCase() + " CUISINE";
    taglineElement.textContent = menu.tagline || "A little taste of something special";

    // Apply the selected design theme
    if (menu.menuStyle === "Minimal Classic") {
        document.documentElement.style.setProperty("--cherry", "#292929");
        document.documentElement.style.setProperty("--red", "#555555");
        document.documentElement.style.setProperty("--tangerine", "#B59A75");
        document.documentElement.style.setProperty("--ivory", "#FFFFFF");
    }

    if (menu.menuStyle === "Tangerine Pop") {
        document.documentElement.style.setProperty("--cherry", "#8C351D");
        document.documentElement.style.setProperty("--red", "#C34E27");
        document.documentElement.style.setProperty("--tangerine", "#F07848");
        document.documentElement.style.setProperty("--ivory", "#FFF5EB");
    }

    // Group dishes by category
    const categories = {};

    menu.dishes.forEach(dish => {
        if (!categories[dish.category]) {
            categories[dish.category] = [];
        }

        categories[dish.category].push(dish);
    });

    // Display each category
    Object.entries(categories).forEach(([category, dishes]) => {
        const categorySection = document.createElement("section");
        categorySection.className = "menu-category";

        const heading = document.createElement("h2");
        heading.textContent = category;

        categorySection.appendChild(heading);

        dishes.forEach(dish => {
            const item = document.createElement("div");
            item.className = "menu-item";

            const info = document.createElement("div");
            info.className = "menu-item-info";

            const name = document.createElement("h3");
            name.textContent = dish.name;

            info.appendChild(name);

            const dishDescription = dish.description || dish.ingredients;

if (dishDescription) {
    const description = document.createElement("p");
    description.textContent = dishDescription;
    info.appendChild(description);
}

            const price = document.createElement("span");
            price.className = "menu-price";
            price.textContent = "₹" + Number(dish.price).toLocaleString("en-IN");

            item.appendChild(info);
            item.appendChild(price);

            categorySection.appendChild(item);
        });

        contentElement.appendChild(categorySection);
    });
}
