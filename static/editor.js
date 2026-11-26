
// =====================================
// DINE DESIGN - MENU EDITOR
// =====================================

// Get restaurant preferences from the previous page
const preferences = JSON.parse(
    sessionStorage.getItem("dineDesignPreferences") || "{}"
);

// Sample dishes for the initial editor
const sampleDishes = [
    {
        name: "Creamy Alfredo Pasta",
        price: "349",
        description: "Silky Alfredo sauce with herbs and parmesan.",
        category: "Main Course"
    },
    {
        name: "Classic Margherita Pizza",
        price: "299",
        description: "Fresh mozzarella, basil and rich tomato sauce.",
        category: "Pizza"
    },
    {
        name: "Golden Garlic Bread",
        price: "149",
        description: "Toasted bread with garlic butter and herbs.",
        category: "Starters"
    },
    {
        name: "Chocolate Brownie",
        price: "199",
        description: "Rich chocolate brownie served warm.",
        category: "Desserts"
    }
];

// Load saved menu or create sample menu
let menu = JSON.parse(
    sessionStorage.getItem("dineDesignMenu") || "null"
);

if (!Array.isArray(menu) || menu.length === 0) {
    const selectedCategories = preferences.categories || [];

    const categories = selectedCategories.length
        ? selectedCategories
        : ["Starters", "Main Course", "Desserts"];

    menu = sampleDishes
        .filter(dish => categories.includes(dish.category));

    if (menu.length === 0) {
        menu = categories.map(category => ({
            name: `Signature ${category} Dish`,
            price: "249",
            description: `A delicious addition to your ${category} selection.`,
            category: category
        }));
    }

    saveMenu();
}


// =====================================
// DISPLAY RESTAURANT DETAILS
// =====================================

document.getElementById("restaurantName").textContent =
    preferences.restaurantName || "Your Restaurant";

document.getElementById("restaurantInfo").textContent =
    [
        preferences.cuisine,
        preferences.location
    ].filter(Boolean).join(" · ") || "Your cuisine · Your location";

document.getElementById("selectedTheme").textContent =
    preferences.menuTheme || "Cherry Editorial";


// =====================================
// SAVE MENU
// =====================================

function saveMenu() {
    sessionStorage.setItem(
        "dineDesignMenu",
        JSON.stringify(menu)
    );

    sessionStorage.setItem(
        "dineDesignTheme",
        preferences.menuTheme || "Cherry Editorial"
    );
}


// =====================================
// DISPLAY MENU
// =====================================

function renderMenu() {

    const container = document.getElementById("menuCategories");

    container.innerHTML = "";

    const categories = [
        ...new Set(menu.map(dish => dish.category))
    ];

    categories.forEach(category => {

        const section = document.createElement("section");
        section.className = "category-section";

        const heading = document.createElement("div");
        heading.className = "category-heading";

        const title = document.createElement("h3");
        title.textContent = category;

        heading.appendChild(title);
        section.appendChild(heading);

        menu.forEach((dish, index) => {

            if (dish.category !== category) return;

            const card = document.createElement("div");
            card.className = "dish-card";

            const nameInput = document.createElement("input");
            nameInput.className = "dish-name";
            nameInput.value = dish.name;
            nameInput.placeholder = "Dish name";

            nameInput.addEventListener("input", () => {
                menu[index].name = nameInput.value;
                saveMenu();
            });

            const priceInput = document.createElement("input");
            priceInput.className = "dish-price";
            priceInput.type = "number";
            priceInput.min = "0";
            priceInput.value = dish.price;
            priceInput.placeholder = "Price (₹)";

            priceInput.addEventListener("input", () => {
                menu[index].price = priceInput.value;
                saveMenu();
            });

            const descriptionInput = document.createElement("textarea");
            descriptionInput.value = dish.description;
            descriptionInput.placeholder = "Write a delicious description...";

            descriptionInput.addEventListener("input", () => {
                menu[index].description = descriptionInput.value;
                saveMenu();
            });

            const removeButton = document.createElement("button");
            removeButton.className = "remove-dish";
            removeButton.textContent = "Remove";

            removeButton.addEventListener("click", () => {
                menu.splice(index, 1);
                saveMenu();
                renderMenu();
            });

            card.appendChild(nameInput);
            card.appendChild(priceInput);
            card.appendChild(descriptionInput);
            card.appendChild(removeButton);

            section.appendChild(card);
        });

        container.appendChild(section);
    });

    if (menu.length === 0) {
        container.innerHTML = `
            <div class="empty-menu">
                <h3>Your menu is waiting!</h3>
                <p>Start by adding your first dish.</p>
            </div>
        `;
    }

    updateStats();
}


// =====================================
// UPDATE MENU STATISTICS
// =====================================

function updateStats() {

    const categories = new Set(
        menu.map(dish => dish.category)
    );

    document.getElementById("dishTotal").textContent =
        menu.length;

    document.getElementById("categoryTotal").textContent =
        categories.size;
}


// =====================================
// ADD NEW DISH
// =====================================

document.getElementById("addDish").addEventListener("click", () => {

    const categories = [
        ...new Set(menu.map(dish => dish.category))
    ];

    const category = categories[0] || "New Category";

    menu.push({
        name: "New Dish",
        price: "199",
        description: "Add your dish description here.",
        category: category
    });

    saveMenu();
    renderMenu();

});


// =====================================
// PREVIEW MENU
// =====================================

function openPreview() {
    saveMenu();
    window.location.href = "/preview";
}

document.getElementById("previewMenu").addEventListener(
    "click",
    openPreview
);

document.getElementById("bottomPreview").addEventListener(
    "click",
    openPreview
);


// =====================================
// INITIALISE EDITOR
// =====================================

renderMenu();
saveMenu();
