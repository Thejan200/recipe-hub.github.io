import json
import pathlib
import re
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

root = pathlib.Path(__file__).resolve().parents[1]
base = "https://bitesparks.com/"

# Reconstruct the catalog that the browser publishes through recipe-batch-loader.js.
recipe_files = [root / "data/recipes.json"] + sorted(root.glob("data/recipes-batch-*.json"))
video_files = [root / "data/videos.json"] + sorted(root.glob("data/videos-batch-*.json"))
recipes = []
for path in recipe_files:
    data = json.loads(path.read_text(encoding="utf-8"))
    assert isinstance(data, list), f"Expected recipe list in {path.relative_to(root)}"
    recipes.extend(data)
videos = {}
for path in video_files:
    data = json.loads(path.read_text(encoding="utf-8"))
    assert isinstance(data, dict), f"Expected video object in {path.relative_to(root)}"
    videos.update(data)

loader = (root / "assets/js/recipe-batch-loader.js").read_text(encoding="utf-8")
block = re.search(r"const publishedBatchCategories\s*=\s*\{(.*?)\};", loader, re.S)
assert block, "Could not locate publishedBatchCategories in batch loader"
published_batch_ids = set(re.findall(r"['\"]([a-z0-9-]+)['\"]\s*:", block.group(1)))
runtime_published = [r for r in recipes if r.get("status") != "draft" or r.get("id") in published_batch_ids]
runtime_ids = {r.get("id") for r in runtime_published}
assert len(runtime_ids) == len(runtime_published), "Runtime published recipe IDs must be unique"
video_optional = lambda recipe: "Scary Halloween Recipes" in (recipe.get("tags") or [])

for recipe in runtime_published:
    if video_optional(recipe):
        continue
    rid = recipe["id"]
    video = {**videos.get(rid, {}), **(recipe.get("video") or {})}
    for field in ("youtubeId", "title", "channel", "channelUrl", "url", "language"):
        assert video.get(field), f"Runtime published recipe {rid} missing video field {field}"
    assert video["language"].lower() == "en", f"Runtime published recipe {rid} must use an English video"
    assert video.get("thumbnailUrl", "").startswith("https://i.ytimg.com/vi/"), f"Runtime published recipe {rid} needs a YouTube thumbnail URL"
    assert re.fullmatch(r"\d{4}-\d{2}-\d{2}T.+", str(video.get("uploadDate", ""))), f"Runtime published recipe {rid} needs a verified video upload date"

# Sitemap must cover all runtime-published static recipe URLs and all static category collections.
sitemap = ET.parse(root / "sitemap.xml").getroot()
urls = {e.text for e in sitemap.iter() if e.tag.endswith("}loc") and e.text}
for rid in runtime_ids:
    assert base + "recipes/" + rid + "/" in urls, f"Runtime published static recipe missing from sitemap: {rid}"
assert base + "categories.html" in urls, "Categories landing page missing from sitemap"
for category in ("Breakfast", "Lunch", "Dinner", "Beef", "Pork", "Seafood", "Soup", "Dessert", "Healthy", "Chicken", "Vegetarian", "Quick%20%26%20Easy", "USA", "UK", "Canada", "Australia", "Germany", "Italy", "Christmas", "New%20Year", "Scary%20Halloween%20Recipes"):
    slug = category.lower().replace("%20%26%20", "-and-").replace("%20", "-")
    assert base + "categories/" + slug + "/" in urls, f"Static category missing from sitemap: {category}"
assert base + "categories/vegan/" not in urls, "Stale Vegan collection URL should not be in sitemap"

# USA is a controlled cuisine collection and every American-classics recipe must remain launch-ready.
usa_ids = {
    "chicken-and-rice-casserole", "chicken-bacon-ranch-casserole", "bbq-chicken", "chicken-fried-steak",
    "chicken-and-dumplings", "chicken-marsala", "chicken-piccata", "chicken-parmesan-casserole",
    "creamy-tuscan-chicken", "marry-me-chicken"
}
by_id = {r.get("id"): r for r in runtime_published}
assert usa_ids.issubset(runtime_ids), "American classics batch must be runtime-published"
for rid in usa_ids:
    recipe = by_id[rid]
    for field in ("slug", "title", "category", "description", "image", "cuisine", "course", "difficulty", "datePublished", "author"):
        assert recipe.get(field), f"American classic {rid} missing required field {field}"
    assert recipe.get("country") == "USA", f"American classic {rid} must declare country USA"
    assert "USA" in (recipe.get("tags") or []), f"American classic {rid} must belong to the USA collection"
    assert recipe.get("author") == "Thejan Mahakumbura", f"American classic {rid} has the wrong author"
    assert isinstance(recipe.get("ingredients"), list) and recipe["ingredients"], f"American classic {rid} needs ingredients"
    instructions = recipe.get("instructions") or []
    assert len(instructions) >= 8, f"American classic {rid} needs at least 8 detailed instruction steps"
    assert all(isinstance(step, str) and len(step.strip()) >= 80 for step in instructions), f"American classic {rid} contains a short instruction step"
    average_length = sum(len(step.strip()) for step in instructions) / len(instructions)
    assert average_length >= 100, f"American classic {rid} instructions are too terse"
    nutrition = recipe.get("nutrition") or {}
    for field in ("calories", "protein", "carbohydrates", "fat"):
        assert nutrition.get(field), f"American classic {rid} missing nutrition field {field}"
    video = {**videos.get(rid, {}), **(recipe.get("video") or {})}
    assert re.fullmatch(r"[A-Za-z0-9_-]{11}", str(video.get("youtubeId", ""))), f"American classic {rid} has an invalid YouTube ID"
    assert video.get("channelUrl", "").startswith("https://www.youtube.com/") and video.get("channelUrl") != "https://www.youtube.com/", f"American classic {rid} needs a channel-specific YouTube attribution URL"

# UK is a controlled cuisine collection while each recipe retains its primary overlay category.
uk_ids = {
    "chicken-tikka-masala", "chicken-curry", "beef-wellington", "steak-and-kidney-pie", "cottage-pie",
    "shepherds-pie", "lancashire-hotpot", "beef-and-ale-pie", "chicken-and-leek-pie", "fish-pie",
    "apple-crumble", "eton-mess", "victoria-sponge", "bakewell-tart", "lemon-drizzle-cake", "scones",
    "christmas-pudding", "mince-pies", "treacle-tart", "rice-pudding", "bread-and-butter-pudding",
    "chicken-balti", "beef-madras", "lamb-curry", "sausage-casserole", "bubble-and-squeak",
    "welsh-rarebit", "scotch-eggs", "full-english-breakfast", "kedgeree", "fish-and-chips",
    "coronation-chicken", "ploughmans-lunch", "bread-pudding", "sticky-toffee-pudding",
    "cornish-pasty", "sausage-and-mash", "bangers-and-mash", "toad-in-the-hole", "beef-roast-dinner",
    "sunday-roast-chicken", "yorkshire-pudding", "beef-stew", "irish-style-stew", "chicken-korma"
}
assert uk_ids.issubset(runtime_ids), "British classics batches must be runtime-published"
assert len(uk_ids) == 45, "British classics collection must contain 45 approved recipes"
for rid in uk_ids:
    recipe = by_id[rid]
    assert recipe.get("country") == "UK", f"British classic {rid} must declare country UK"
    assert "UK" in (recipe.get("tags") or []), f"British classic {rid} must belong to the UK collection"
    assert recipe.get("category") and recipe.get("category") != "UK", f"British classic {rid} must retain its primary overlay category"

# Canada country collection and overlapping meal/protein categories are kept in sync.
canada_recipe = by_id["maple-glazed-ham"]
assert canada_recipe["country"] == "Canada" and {"Canada", "Dinner", "Pork"}.issubset(set(canada_recipe["tags"]))
assert canada_recipe["category"] == "Pork" and "maple-glazed-ham" in runtime_ids
assert "Canada" in next(g["categories"] for g in json.loads((root / "data/category-taxonomy.json").read_text())["groups"] if g["id"] == "cuisine")
assert (root / json.loads((root / "data/category-images.json").read_text())["Canada"]).is_file()
assert (root / canada_recipe["image"].split("?")[0]).is_file()

taxonomy = json.loads((root / "data/category-taxonomy.json").read_text(encoding="utf-8"))

# Seasonal collections are curated overlays and keep every recipe's primary category intact.
seasonal_expected = {
    "Christmas": {'awesome-slow-cooker-pot-roast', 'chicken-and-leek-pie', 'treacle-tart', 'cinnamon-rolls', 'beef-roast-dinner', 'chocolate-fudge', 'baked-mac-and-cheese', 'apple-crumble', 'apple-pie', 'pumpkin-pie', 'chocolate-cake', 'bread-and-butter-pudding', 'beef-wellington', 'shepherds-pie', 'easy-sugar-cookies', 'classic-chocolate-chip-cookies', 'carrot-cake', 'steak-and-kidney-pie', 'pork-loin-roast', 'pork-tenderloin', 'christmas-pudding', 'mince-pies', 'yorkshire-pudding', 'cheesecake', 'maple-glazed-ham', 'breakfast-casserole', 'sausage-casserole', 'sticky-toffee-pudding', 'sunday-roast-chicken', 'sausage-breakfast-casserole', 'cottage-pie', 'classic-chicken-pot-pie', 'pecan-pie', 'red-velvet-cake', 'peanut-butter-blossom-cookies', 'chocolate-peanut-butter-balls', 'christmas-spritz-cookies', 'homemade-eggnog', 'soft-gingerbread-cookies', 'christmas-sugar-cookies-royal-icing', 'glazed-christmas-ham', 'make-ahead-green-bean-casserole', 'cranberry-brie-bites', 'christmas-cheese-ball', 'pigs-in-blankets', 'cranberry-cocktail-meatballs', 'cranberry-cream-cheese-pinwheels', 'spinach-puff-pastry-pinwheels', 'baked-cranberry-brie', 'pomegranate-guacamole', 'christmas-hummus-wreath', 'mini-beef-wellingtons', 'crab-stuffed-mushrooms', 'hot-crab-dip', 'christmas-snack-mix', 'candied-pecans', 'rosemary-roasted-mixed-nuts', 'white-chocolate-christmas-popcorn', 'parmesan-cheese-straws', 'christmas-sausage-rolls', 'bacon-cheddar-pinwheels', 'cranberry-walnut-cheese-dip', 'classic-roast-turkey', 'herb-butter-turkey-crown', 'christmas-prime-rib-roast', 'roast-goose-with-apples', 'crispy-roast-duck', 'pineapple-glazed-baked-ham', 'slow-cooker-christmas-ham', 'christmas-beef-tenderloin', 'crown-roast-of-pork', 'apple-stuffed-pork-loin', 'salmon-en-croute', 'christmas-eve-cioppino', 'turkey-pot-pie', 'leftover-turkey-curry', 'ham-and-potato-bake', 'canadian-tourtiere', 'christmas-tamales', 'roast-turkey-breast', 'honey-mustard-roast-ham', 'christmas-seafood-paella', 'crispy-roast-potatoes', 'garlic-mashed-potatoes', 'scalloped-potatoes', 'potato-gratin-dauphinoise', 'sweet-potato-casserole', 'green-beans-almondine', 'brussels-sprouts-with-bacon', 'honey-glazed-carrots', 'homemade-cranberry-sauce', 'orange-cranberry-relish', 'classic-bread-stuffing', 'cornbread-dressing', 'sausage-and-sage-stuffing', 'wild-rice-pilaf', 'creamed-spinach', 'cauliflower-cheese-bake', 'roasted-root-vegetables', 'braised-red-cabbage', 'christmas-cranberry-salad', 'waldorf-salad', 'peppermint-bark', 'gingerbread-men-cookies', 'linzer-cookies', 'jam-thumbprint-cookies', 'snowball-cookies', 'snickerdoodle-cookies', 'molasses-crinkle-cookies', 'christmas-shortbread-cookies', 'cranberry-orange-cookies', 'white-chocolate-cranberry-cookies', 'chocolate-peppermint-cookies', 'candy-cane-cookies', 'stained-glass-cookies', 'pfeffernusse-cookies', 'lebkuchen', 'italian-ricotta-cookies', 'pizzelle-cookies', 'cranberry-pistachio-biscotti', 'fruitcake-cookies', 'gingerbread-crinkle-cookies', 'christmas-trifle', 'chocolate-yule-log', 'traditional-christmas-fruitcake', 'german-christmas-stollen', 'italian-panettone', 'eggnog-cheesecake', 'peppermint-cheesecake', 'gingerbread-cheesecake', 'cinnamon-roll-casserole', 'gingerbread-pancakes', 'eggnog-french-toast-bake', 'cranberry-orange-muffins', 'christmas-cranberry-punch', 'mulled-wine', 'mulled-apple-cider', 'peppermint-hot-chocolate', 'christmas-sangria', 'cranberry-christmas-mocktail', 'christmas-morning-strata', 'panettone-bread-pudding', 'peanut-butter-buckeyes', 'christmas-crack-saltine-toffee', 'raspberry-almond-thumbprint-cookies', 'hot-cocoa-cookies', 'whipped-feta-hot-honey-crostini', 'grinch-cookies', 'eggnog-cookies', 'christmas-tree-pull-apart-bread', 'charcuterie-gingerbread-house', 'coquito'},
    "New Year": {'bbq-ribs', 'chicken-fajitas', 'chicken-marsala', 'french-toast', 'new-york-cheesecake', 'chocolate-fudge', 'sausage-and-peppers', 'honey-glazed-chicken-breast', 'air-fryer-mozzarella-sticks', 'chocolate-cake', 'beef-wellington', 'eggs-benedict', 'marry-me-chicken', 'brownies', 'steak-bites', 'air-fryer-chicken-wings', 'chicken-parmesan', 'scotch-eggs', 'coronation-chicken', 'garlic-butter-steak', 'cheesecake', 'maple-glazed-ham', 'breakfast-casserole', 'home-fries', 'sticky-toffee-pudding', 'ham-and-cheese-casserole', 'buffalo-chicken-dip', 'baby-back-ribs', 'sausage-breakfast-casserole', 'hash-browns', 'eton-mess', 'victoria-sponge', 'pecan-pie', 'red-velvet-cake', 'beef-nachos', 'spinach-artichoke-dip', 'baked-brie-with-honey', 'cocktail-meatballs', 'jalapeno-poppers', 'tomato-bruschetta', 'mini-quiches', 'bacon-wrapped-dates', 'chocolate-fondue', 'sparkling-party-punch', 'tiramisu'}
}
for seasonal_name, expected_ids in seasonal_expected.items():
    assert expected_ids.issubset(runtime_ids), f"{seasonal_name} collection includes an unpublished recipe"
    assert len(expected_ids) == len(set(expected_ids)), f"{seasonal_name} collection has duplicate IDs"
seasonal_block = re.search(r"const seasonalRecipeCategories\s*=\s*(\{.*?\});", loader)
assert seasonal_block, "Seasonal collection mapping missing from batch loader"
seasonal_mapping = json.loads(seasonal_block.group(1))
for seasonal_name, expected_ids in seasonal_expected.items():
    actual_ids = {rid for rid, categories in seasonal_mapping.items() if seasonal_name in categories}
    assert actual_ids == expected_ids, f"{seasonal_name} mapping does not match its approved recipe set"
assert "Christmas" in taxonomy["categories"] and "New Year" in taxonomy["categories"] and "Scary Halloween Recipes" in taxonomy["categories"]
assert set(next(g["categories"] for g in taxonomy["groups"] if g["id"] == "occasion")) == {"Christmas", "New Year", "Scary Halloween Recipes"}
for seasonal_name in seasonal_expected:
    image_path = root / json.loads((root / "data/category-images.json").read_text(encoding="utf-8"))[seasonal_name]
    assert image_path.is_file(), f"Missing category image for {seasonal_name}"

# Dynamic collection surfaces must use one cache-busting site.js version so behavior stays consistent.
# The legacy query URL documents are intentional noindex redirects; their static
# canonical replacements are checked by validate_static_seo.py.
for name in ("index.html", "recipes.html", "categories.html", "favorites.html"):
    text = (root / name).read_text(encoding="utf-8")
    assert 'assets/js/site.js?v=20' in text, f"Stale site.js cache version on {name}"
    assert 'assets/js/app.js?v=18' in text, f"Stale app.js cache version on {name}"

# BiteSparks is the public brand. The legacy repository URL remains valid until a separate URL migration.
brand_files = (
    "index.html", "recipes.html", "categories.html", "category.html", "recipe.html", "favorites.html",
    "about.html", "contact.html", "privacy.html", "terms.html", "disclaimer.html", "cookie-policy.html",
    "404.html", "healthcheck.html", "admin/index.html", "site.webmanifest", "README.md",
    "data/category-taxonomy.json", "assets/logo.svg", "assets/js/recipe-batch-loader.js"
)
for name in brand_files:
    text = (root / name).read_text(encoding="utf-8")
    assert "Recipe Hub" not in text, f"Legacy public brand text remains in {name}"
manifest = json.loads((root / "site.webmanifest").read_text(encoding="utf-8"))
assert manifest.get("name") == "BiteSparks" and manifest.get("short_name") == "BiteSparks", "Manifest must use BiteSparks branding"
taxonomy = json.loads((root / "data/category-taxonomy.json").read_text(encoding="utf-8"))
assert taxonomy.get("title") == "BiteSparks Category Taxonomy", "Category taxonomy must use BiteSparks branding"
site = (root / "assets/js/site.js").read_text(encoding="utf-8")
app = (root / "assets/js/app.js").read_text(encoding="utf-8")
assert "Recipe Hub" not in site and "Recipe Hub" not in app, "Legacy runtime brand text remains in JavaScript"
assert "bs-saved" in app, "BiteSparks saved-recipe storage key is missing"
# Saved count belongs on the saved-recipes page only, never in the header nav.
favorites = (root / "favorites.html").read_text(encoding="utf-8")
assert 'id="saved-count"' in favorites, "Saved-recipes page must show the saved count"
assert "saved-count" in app, "app.js must update the saved-recipes page count"
assert "♡ Saved</a>" in favorites, "Header Saved link must not carry a count"
# Saved cards must keep the normal homepage recipe-card grid/size, never a wide banner.
assert 'id="saved-results" class="recipe-grid"' in favorites, "Saved results must use the homepage recipe-grid"
assert "#saved-results.recipe-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:25px" in favorites, "Saved grid must match the homepage 3-column recipe grid"
assert "#saved-results .recipe-image{aspect-ratio:16/9" in favorites, "Saved card images must keep the homepage 16/9 aspect"
assert "@media(max-width:850px){#saved-results.recipe-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}" in favorites, "Saved grid must match the homepage tablet columns"
assert "@media(max-width:520px){#saved-results.recipe-grid{grid-template-columns:minmax(0,1fr)}}" in favorites, "Saved grid must match the homepage mobile column"
for header_source in ("assets/js/app.js", "assets/js/site.js", "assets/js/site-core.js", "assets/js/static-pages.js", "tools/build-static-seo-pages.js"):
    header_text = (root / header_source).read_text(encoding="utf-8")
    assert "Saved (" not in header_text and "Saved ${" not in header_text, f"Header saved-count logic must not return in {header_source}"
# Temperatures must always carry the degree symbol (180°C / 350°F), never a
# bare unit such as "180C", "180 C" or "165 degrees F" in source data or in
# generated recipe/story/category pages.
bare_temperature = re.compile(r"\d+\s+degrees?\s+[CF]\b|(?<![\w#.\-/])\d{2,3}\s?[CF](?![A-Za-z])")
for temp_path in sorted(root.glob("data/*.json")) + sorted(root.glob("recipes/*/index.html")) + sorted(root.glob("stories/*/index.html")) + sorted(root.glob("categories/*/index.html")):
    temp_match = bare_temperature.search(temp_path.read_text(encoding="utf-8"))
    assert not temp_match, f"Bare temperature without degree symbol in {temp_path.relative_to(root)}: {temp_match.group(0) if temp_match else ''}"
cookie_consent = (root / "assets/js/cookieconsent-config.js").read_text(encoding="utf-8")
assert "CookieConsent.run" in cookie_consent, "CookieConsent configuration is missing"
assert "CookieConsent.showPreferences()" in cookie_consent, "Cookie settings control must reopen preferences"
assert "bs-cookie-choice" not in app and "bs-cookie-choice" not in site, "Obsolete duplicate cookie-choice runtime must not return"
assert "bs-theme" in app and "bs-theme" in site, "BiteSparks theme storage key is missing"
assert "__bsAuditPatched" in site and "bsMenuBound" in site, "BiteSparks runtime marker names are missing"
assert "newest.slice(0,6)" in app and "b.index-a.index" in app, "Home latest recipes must be date-sorted with newest catalog entries winning date ties"
home = (root / "index.html").read_text(encoding="utf-8")
assert home.count('class="recipe-card"') >= 12, "Homepage must carry static featured/latest recipe cards for crawlers"
assert 'id="featured" class="recipe-grid"><a class="recipe-card"' in home, "Homepage featured section must be pre-filled statically"
assert 'id="latest" class="recipe-grid"><a class="recipe-card"' in home, "Homepage latest section must be pre-filled statically"
assert "BiteSparks by Thejan Mahakumbura All rights reserved." in home, "Homepage footer must name the author"
assert "Category not found" in app and "noindex,follow" in app, "Unknown category pages must not be indexable"
assert "new URL(r.image,SITE_URL).href" in app, "Recipe social/schema images must use absolute URLs"
assert "thumbnailUrl" in app and "uploadDate" in app, "Recipe VideoObject schema must include required metadata"

# Catch the historic veggie-soup date mapping regression and require an audited fallback.
assert ("'veggie-soup':'2026-08-31'" in app or "result.id==='veggie-soup'" in site), "veggie-soup needs datePublished mapping"

# Core indexable static pages should carry canonical URLs.
for name in ("index.html", "recipes.html", "categories.html", "category.html", "recipe.html", "about.html", "contact.html", "privacy.html", "terms.html", "disclaimer.html", "cookie-policy.html"):
    text = (root / name).read_text(encoding="utf-8")
    assert 'rel="canonical"' in text, f"Missing canonical link in {name}"

# Legal/contact navigation must remain usable on mobile and expose the standard site navigation.
expected_nav = ["index.html", "recipes.html", "categories.html", "category.html?category=Healthy", "category.html?category=Quick%20%26%20Easy", "about.html", "contact.html"]
for name in ("privacy.html", "terms.html", "disclaimer.html", "cookie-policy.html", "contact.html"):
    text = (root / name).read_text(encoding="utf-8")
    assert 'class="menu-toggle"' in text and 'type="button"' in text, f"Mobile menu button incomplete in {name}"
    for href in expected_nav:
        assert f'href="{href}"' in text, f"Standard navigation link {href} missing in {name}"
    assert 'href="favorites.html"' in text, f"Saved link missing in {name}"

# Validate inline JavaScript too; this would have caught the earlier recipes pagination regression.
class ScriptParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.capture = False; self.kind = ""; self.parts = []; self.scripts = []
    def handle_starttag(self, tag, attrs):
        if tag != "script": return
        attrs = dict(attrs)
        if attrs.get("src"): return
        self.kind = attrs.get("type", "").lower()
        if self.kind in ("application/ld+json", "application/json"): return
        self.capture = True; self.parts = []
    def handle_data(self, data):
        if self.capture: self.parts.append(data)
    def handle_endtag(self, tag):
        if tag == "script" and self.capture:
            self.scripts.append("".join(self.parts)); self.capture = False; self.parts = []

for html in list(root.glob("*.html")) + list((root / "admin").glob("*.html")):
    parser = ScriptParser(); parser.feed(html.read_text(encoding="utf-8"))
    for index, script in enumerate(parser.scripts, 1):
        if not script.strip(): continue
        with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as f:
            f.write(script); temp = pathlib.Path(f.name)
        try:
            result = subprocess.run(["node", "--check", str(temp)], capture_output=True, text=True)
            assert result.returncode == 0, f"Inline JavaScript syntax error in {html.relative_to(root)} script {index}: {result.stderr.strip()}"
        finally:
            temp.unlink(missing_ok=True)

# Every current and future runtime recipe receives at least five search aliases
# and five relevant search/SEO phrases from the client-side metadata generator.
for recipe in runtime_published:
    title = re.sub(r"[^a-z0-9]+", " ", str(recipe.get("title", "")).lower()).strip()
    simple = re.sub(r"\b(classic|easy|best|homemade|traditional|old fashioned|quick|simple)\b", " ", title)
    simple = re.sub(r"\s+", " ", simple).strip() or title
    assert len({title, simple, simple[:-1] if simple.endswith("s") else simple + "s", f"{recipe.get('category', '').lower()} {simple}", f"{recipe.get('country') or recipe.get('cuisine') or ''} {simple}", f"recipe {simple}"}) >= 5, f"Search metadata cannot produce five aliases for {recipe['id']}"
assert "recipeSearchMetadata" in app and "searchAliases" in app and "seoKeywords" in app, "Automatic recipe search metadata is missing"
assert "levenshtein" in app and "isCloseSearchToken" in app and "matchesRecipeSearch" in app, "Typo-tolerant recipe search is missing"
assert "'keywords':r.seoKeywords.join(', ')" in app, "Recipe schema SEO keywords are missing"

# Validate remaining WebP assets are actually WebP files.
for path in root.rglob("*.webp"):
    raw = path.read_bytes()
    assert len(raw) >= 12 and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP", f"Invalid WebP asset: {path.relative_to(root)}"

# Every visible temperature shows both units: main unit outside, exact
# converted unit in brackets (F = C*9/5+32, C = (F-32)*5/9, nearest whole
# degree). No single-unit temperatures and no approximate oven-table pairs.
import math

_deg = r"(?:°|\\u00b0)"
_temp_range_pair = re.compile(r"(\d+)[–—-](\d+)" + _deg + r"([CF]) \((\d+)[–—-](\d+)" + _deg + r"([CF])\)")
_temp_pair = re.compile(r"(\d+)" + _deg + r"([CF]) ?\((\d+)" + _deg + r"([CF])\)")
_temp_single = re.compile(r"(\d+)" + _deg + r"([CF])")


def _converted(value, unit):
    return math.floor(value * 9 / 5 + 32 + 0.5) if unit == "C" else math.floor((value - 32) * 5 / 9 + 0.5)


_temp_files = (
    list(root.glob("data/*.json"))
    + list(root.rglob("*.html"))
    + [root / "assets/js/app.js"]
)
for _path in _temp_files:
    _text = _path.read_text(encoding="utf-8", errors="ignore")
    if "°" not in _text and "\\u00b0" not in _text:
        continue
    _spans = []
    for _m in _temp_range_pair.finditer(_text):
        _spans.append(_m.span())
        _a, _b, _u, _c, _d, _bu = int(_m.group(1)), int(_m.group(2)), _m.group(3), int(_m.group(4)), int(_m.group(5)), _m.group(6)
        assert _u != _bu and _converted(_a, _u) == _c and _converted(_b, _u) == _d, (
            f"Inexact temperature range pair '{_m.group(0)}' in {_path.relative_to(root)}; "
            "use the exact formula conversion rounded to the nearest degree"
        )
    for _m in _temp_pair.finditer(_text):
        if any(_s <= _m.start() < _e for _s, _e in _spans):
            continue
        _spans.append(_m.span())
        _a, _u, _b, _bu = int(_m.group(1)), _m.group(2), int(_m.group(3)), _m.group(4)
        assert _u != _bu and _converted(_a, _u) == _b, (
            f"Inexact temperature pair '{_m.group(0)}' in {_path.relative_to(root)}; "
            "use the exact formula conversion rounded to the nearest degree"
        )
    for _m in _temp_single.finditer(_text):
        assert any(_s <= _m.start() < _e for _s, _e in _spans), (
            f"Single-unit temperature '{_m.group(0)}' in {_path.relative_to(root)}; "
            "show both units, e.g. 180°C (356°F) or 350°F (177°C)"
        )

print(f"EXTENDED OK: {len(runtime_published)} runtime-published recipes, complete video coverage, sitemap coverage, BiteSparks brand consistency, American- and British-classics quality gates, cache-version consistency, canonical/navigation checks, inline JavaScript syntax, and image-file integrity PASS.")
