
import os
import json
import logging

from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

app = Flask(__name__, static_folder="static")
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0

logging.basicConfig(level=logging.INFO)


# -----------------------------
# PAGE ROUTES
# -----------------------------

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/builder")
def builder():
    return render_template("builder.html")


@app.route("/editor")
def editor():
    return render_template("editor.html")


@app.route("/preview")
def preview():
    return render_template("preview.html")


# -----------------------------
# GROQ CONFIGURATION
# -----------------------------

def get_groq_client():
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError("Groq API key is missing from your .env file.")

    return Groq(api_key=api_key)


def get_groq_model():
    return os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")


# -----------------------------
# AI MENU GENERATION
# -----------------------------

@app.route("/api/generate-menu", methods=["POST"])
def generate_menu():

    data = request.get_json(silent=True) or {}

    restaurant_name = str(data.get("restaurantName", "")).strip()
    restaurant_type = str(data.get("restaurantType", "")).strip()
    cuisine = str(data.get("cuisine", "")).strip()

    if not restaurant_name or not restaurant_type or not cuisine:
        return jsonify({
            "success": False,
            "error": "Please provide restaurant name, type and cuisine."
        }), 400

    location = str(data.get("location", "")).strip()
    audience = str(data.get("targetAudience", "")).strip()
    description = str(data.get("description", "")).strip()

    menu_type = str(data.get("menuType", "Regular")).strip()
    price_range = str(data.get("priceRange", "Moderate")).strip()
    dietary_preference = str(
        data.get("dietaryPreference", "No preference")
    ).strip()

    theme = str(data.get("theme", "Classic")).strip()
    theme_instructions = str(
        data.get("themeInstructions", "")
    ).strip()

    menu_instructions = str(
        data.get("menuInstructions", "")
    ).strip()

    categories = data.get("categories", [])

    if not isinstance(categories, list):
        categories = []

    categories = [
        str(category).strip()
        for category in categories
        if str(category).strip()
    ]

    if not categories:
        categories = ["Starters", "Main Course", "Desserts"]

    allowed_counts = ["10", "15", "25", "35", "50"]
    requested_count = str(data.get("dishCount", "10"))

    if requested_count not in allowed_counts:
        requested_count = "10"

    prompt = f"""
You are an expert restaurant menu consultant and professional chef.

Create a creative, realistic and commercially attractive restaurant menu.

RESTAURANT DETAILS:
Restaurant name: {restaurant_name}
Restaurant type: {restaurant_type}
Cuisine: {cuisine}
Location: {location}
Target audience: {audience}
Restaurant description: {description}

MENU REQUIREMENTS:
Menu type: {menu_type}
Categories: {", ".join(categories)}
Number of dishes: {requested_count}
Price range: {price_range}
Dietary preference: {dietary_preference}
Additional instructions: {menu_instructions}

DESIGN DIRECTION:
Menu theme: {theme}
Theme instructions: {theme_instructions}

IMPORTANT:
1. Generate exactly {requested_count} dishes.
2. Use realistic dish names and prices.
3. Write short, appetising descriptions.
4. Avoid duplicate dishes.
5. Respect dietary preferences.
6. Use the requested categories.
7. Return valid JSON only.

Return this exact structure:

{{
    "menu": [
        {{
            "name": "Dish name",
            "price": "₹250",
            "description": "Short appetising description.",
            "category": "Starters"
        }}
    ]
}}
"""

    try:
        client = get_groq_client()

        response = client.chat.completions.create(
            model=get_groq_model(),
            messages=[
                {
                    "role": "system",
                    "content": "You generate restaurant menus. Return only valid JSON."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_completion_tokens=12000,
            response_format={"type": "json_object"}
        )

        response_text = response.choices[0].message.content

        if not response_text:
            raise ValueError("Groq returned an empty response.")

        result = json.loads(response_text)
        menu = result.get("menu", [])

        if not isinstance(menu, list) or not menu:
            raise ValueError("No menu was returned.")

        clean_menu = []

        for dish in menu:
            if not isinstance(dish, dict):
                continue

            name = str(dish.get("name", "")).strip()
            price = str(dish.get("price", "")).strip()
            dish_description = str(
                dish.get("description", "")
            ).strip()
            category = str(dish.get("category", "")).strip()

            if name and price and dish_description and category:
                clean_menu.append({
                    "name": name,
                    "price": price,
                    "description": dish_description,
                    "category": category
                })

        if not clean_menu:
            raise ValueError("No valid dishes were generated.")

        app.logger.info(
            "Generated %s dishes for %s",
            len(clean_menu),
            restaurant_name
        )

        return jsonify({
            "success": True,
            "menu": clean_menu
        })

    except Exception as error:
        app.logger.exception("Groq menu generation failed")

        return jsonify({
            "success": False,
            "error": str(error)
        }), 500


# -----------------------------
# AI DISH DESCRIPTION
# -----------------------------

@app.route("/api/generate-description", methods=["POST"])
def generate_description():

    data = request.get_json(silent=True) or {}

    dish_name = str(data.get("name", "")).strip()
    ingredients = str(data.get("ingredients", "")).strip()
    category = str(data.get("category", "")).strip()

    if not dish_name:
        return jsonify({
            "success": False,
            "error": "Please enter a dish name."
        }), 400

    prompt = f"""
You are a professional restaurant menu copywriter.

Write a premium and appetising menu description.

Dish: {dish_name}
Ingredients: {ingredients}
Category: {category}

Keep the description concise, professional and attractive.
Do not invent ingredients.
Return only the description.
"""

    try:
        client = get_groq_client()

        response = client.chat.completions.create(
            model=get_groq_model(),
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_completion_tokens=300
        )

        description = (
            response.choices[0].message.content or ""
        ).strip()

        if not description:
            raise ValueError("Groq returned an empty description.")

        return jsonify({
            "success": True,
            "description": description
        })

    except Exception as error:
        app.logger.exception("Groq description generation failed")

        return jsonify({
            "success": False,
            "error": str(error)
        }), 500


# -----------------------------
# RUN APPLICATION
# -----------------------------

if __name__ == "__main__":
    app.run(
        debug=True,
        port=5001,
        use_reloader=False
    )
