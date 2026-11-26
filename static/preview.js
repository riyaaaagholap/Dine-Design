document.addEventListener("DOMContentLoaded", function () {

    const preferences = JSON.parse(
        sessionStorage.getItem("dineDesignPreferences") || "{}"
    );

    const menu = JSON.parse(
        sessionStorage.getItem("dineDesignMenu") || "[]"
    );

    const theme = sessionStorage.getItem("dineDesignTheme") || "Cherry Editorial";

    document.getElementById("previewRestaurant").textContent =
        preferences.restaurantName || "Your Restaurant";

    document.getElementById("previewInfo").textContent =
        [
            preferences.cuisine,
            preferences.restaurantType,
            preferences.location
        ].filter(Boolean).join(" · ") || "A menu crafted with love.";

    document.getElementById("footerRestaurant").textContent =
        preferences.restaurantName || "DINE DESIGN";

    const container = document.getElementById("previewCategories");
    const emptyPreview = document.getElementById("emptyPreview");

    container.innerHTML = "";

    if (!Array.isArray(menu) || menu.length === 0) {
        emptyPreview.hidden = false;
        return;
    }

    emptyPreview.hidden = true;

    const categories = [...new Set(menu.map(dish => dish.category || "Our Menu"))];

    categories.forEach(category => {

        const section = document.createElement("section");
        section.className = "preview-category";

        const heading = document.createElement("h3");
        heading.textContent = category;

        section.appendChild(heading);

        menu.forEach(dish => {

            if ((dish.category || "Our Menu") !== category) return;

            const dishCard = document.createElement("article");
            dishCard.className = "preview-dish";

            const details = document.createElement("div");
            details.className = "dish-details";

            const name = document.createElement("h4");
            name.textContent = dish.name || "Unnamed Dish";

            const description = document.createElement("p");
            description.textContent = dish.description || "";

            const price = document.createElement("div");
            price.className = "dish-price";
            price.textContent = "₹" + (dish.price || "0");

            details.appendChild(name);
            details.appendChild(description);

            dishCard.appendChild(details);
            dishCard.appendChild(price);

            section.appendChild(dishCard);
        });

        container.appendChild(section);
    });

    document.getElementById("printMenu").addEventListener("click", function () {
        window.print();
    });

    document.documentElement.dataset.theme = theme;
});
