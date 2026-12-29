import pathlib

root = pathlib.Path(__file__).resolve().parents[1]
js_files = sorted((root / "assets/js").glob("*.js"))

forbidden = (
    "rh-saved",
    "rh-theme",
    "rh-cookie-choice",
    "__rh",
    "rhMenuBound",
    "window.RecipeHub",
    "window.RecipeHubSEO",
)

for path in js_files:
    text = path.read_text(encoding="utf-8")
    for token in forbidden:
        assert token not in text, f"Legacy Recipe Hub internal token {token!r} remains in {path.relative_to(root)}"

app = (root / "assets/js/app.js").read_text(encoding="utf-8")
site = (root / "assets/js/site.js").read_text(encoding="utf-8")
cookie_consent = (root / "assets/js/cookieconsent-config.js").read_text(encoding="utf-8")
for key in ("bs-saved", "bs-theme"):
    assert key in app or key in site, f"Expected BiteSparks browser-storage key {key!r} is missing"
assert "CookieConsent.run" in cookie_consent, "CookieConsent configuration is missing"
# Consent-gated ad placements must stay wired for every page type, and the
# existing Social Bar must not be dropped.
for token in (
    "adsterra-social-bar-script",
    "isCategoriesIndexPage",
    "isCategoryDetailPage",
    "isStoriesIndexPage",
    "isBooksPage",
    "isSavedPage",
    "loadPageDisplayAds",
):
    assert token in cookie_consent, f"Ad placement wiring {token!r} is missing"

site_data = (root / "assets/js/site-data.js").read_text(encoding="utf-8")
seo = (root / "assets/js/seo.js").read_text(encoding="utf-8")
assert "window.BiteSparks=" in site_data, "BiteSparks site-data namespace missing"
assert "window.BiteSparksSEO=" in seo, "BiteSparks SEO namespace missing"

print("BRAND OK: BiteSparks internal namespaces and browser-storage keys are clean.")
