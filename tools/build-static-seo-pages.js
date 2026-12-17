#!/usr/bin/env node
/*
 * Build-time only. This script creates plain HTML for GitHub Pages; it never
 * starts a server, sends data anywhere, or uses a database/API.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const siteUrl = 'https://bitesparks.com/';
const marker = '.bitesparks-static-output';
const cookieConsentHead = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orestbida/cookieconsent@3.2.1/dist/cookieconsent.css">';
const cookieConsentScript = prefix => `<script type="module" src="${prefix}assets/js/cookieconsent-config.js?v=1"></script>`;
const staticCategoryNames = new Set(['Breakfast', 'Lunch', 'Dinner', 'Chicken', 'Beef', 'Pork', 'Seafood', 'Soup', 'Dessert', 'Pasta', 'Salad', 'Appetizer', 'USA', 'Canada', 'Australia', 'UK', 'Germany', 'Italy', 'Healthy', 'Vegetarian', 'Quick & Easy', 'Christmas', 'New Year', 'Scary Halloween Recipes']);
// The established exception is limited to the existing Halloween novelty pages.
// Every other recipe requires a relevant, embeddable English tutorial.
const videoOptional = recipe => Array.isArray(recipe.tags) && recipe.tags.includes('Scary Halloween Recipes');

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const minuteValue = value => {
  const text = String(value ?? '').trim();
  if (/^\d+$/.test(text)) return Number(text);
  const hours = text.match(/(?:PT)?(\d+)H/i);
  const minutes = text.match(/(?:PT)?(?:\d+H)?(\d+)M/i);
  return (hours ? Number(hours[1]) * 60 : 0) + (minutes ? Number(minutes[1]) : 0);
};
// Keep timing data in minutes for Recipe JSON-LD, but never expose an
// unformatted multi-hour value such as "265 min" to readers.
const displayDuration = value => {
  const minutes = Math.max(0, Number(value) || 0);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (!hours) return `${remainder} min`;
  if (!remainder) return `${hours} hr`;
  return `${hours} hr ${remainder} min`;
};
const slugify = value => String(value ?? '').toLowerCase().trim()
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const isoDuration = minutes => `PT${Math.max(0, Number(minutes) || 0)}M`;
// A concise, descriptive label for Recipe/HowToStep structured data. This is
// intentionally derived from the visible instruction, so the JSON-LD remains
// faithful to the on-page recipe content without adding editorial claims.
const stepName = instruction => {
  const text = String(instruction ?? '').replace(/\s+/g, ' ').trim();
  const clause = text.split(/[.;]|,\s+(?:then|before|while|until|and)\s+/i)[0].trim();
  const words = clause.split(' ').filter(Boolean);
  const label = words.slice(0, 12).join(' ');
  return label.length > 90 ? `${label.slice(0, 87).trimEnd()}…` : (label || 'Prepare the recipe');
};
const publishedDateFallbacks = {
  'lemon-chicken-pasta': '2026-08-31', 'avocado-toast': '2026-08-31',
  'salmon-bowl': '2026-08-31', 'berry-parfait': '2026-08-31',
  'vegetable-soup': '2026-08-31', 'veggie-soup': '2026-08-31',
  'honey-glazed-chicken-breast': '2026-09-03', 'classic-family-meatloaf': '2026-09-03',
  'baked-mac-and-cheese': '2026-09-03', 'easy-lasagna': '2026-09-03',
  'air-fryer-chicken-wings': '2026-09-03', 'golden-baked-pork-chops': '2026-09-03',
  'old-fashioned-beef-stew': '2026-09-03', 'ground-beef-tacos': '2026-09-03',
  'spaghetti-and-meatballs': '2026-09-03', 'fluffy-buttermilk-pancakes': '2026-09-03',
  'classic-banana-bread': '2026-09-03', 'easy-sugar-cookies': '2026-09-03',
  'awesome-slow-cooker-pot-roast': '2026-09-03', 'classic-chicken-pot-pie': '2026-09-03',
  'classic-chocolate-chip-cookies': '2026-09-03', 'southern-fried-chicken': '2026-09-03',
  'buffalo-chicken-dip': '2026-09-03', 'chicken-alfredo': '2026-09-03',
  'chicken-parmesan': '2026-09-03', 'chicken-enchiladas': '2026-09-03',
  'chicken-fajitas': '2026-09-03', 'chicken-fried-rice': '2026-09-03',
  'chicken-caesar-salad': '2026-09-03', 'chicken-noodle-soup': '2026-09-03'
};

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

function catalogFromRuntimeLoader() {
  const nativeFetch = async input => {
    const url = typeof input === 'string' ? input : input.url;
    const relative = new URL(url, 'https://bitesparks.local/').pathname.replace(/^\//, '');
    const target = path.join(root, relative);
    try { return new Response(fs.readFileSync(target, 'utf8'), { status: 200 }); }
    catch { return new Response('', { status: 404 }); }
  };
  const window = { fetch: nativeFetch, location: { href: 'https://bitesparks.local/index.html' } };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/js/recipe-batch-loader.js'), 'utf8'), {
    window, Response, Map, Promise, console, URL
  });
  return Promise.all([
    window.fetch('data/recipes.json').then(response => response.json()),
    window.fetch('data/videos.json').then(response => response.json())
  ]).then(([recipes, videos]) => recipes.filter(recipe => recipe.status !== 'draft').map(recipe => {
    const prep = minuteValue(recipe.prepTime ?? recipe.prep);
    const cook = minuteValue(recipe.cookTime ?? recipe.cook);
    const total = minuteValue(recipe.totalTime) || prep + cook;
    const datePublished = recipe.datePublished || publishedDateFallbacks[recipe.id] || '2026-09-29';
    return {
      ...recipe,
      description: recipe.description || recipe.desc || '',
      ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
      instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
      tags: Array.isArray(recipe.tags) ? recipe.tags : [],
      prep, cook, total, datePublished,
      video: { ...(videos[recipe.id] || {}), ...(recipe.video || {}) }
    };
  }));
}

function prepareOutput(relativeDirectory) {
  const directory = path.join(root, relativeDirectory);
  if (fs.existsSync(directory)) {
    const existingMarker = path.join(directory, marker);
    if (!fs.existsSync(existingMarker)) {
      throw new Error(`Refusing to replace ${relativeDirectory}: it is not marked as BiteSparks generated output.`);
    }
    fs.rmSync(directory, { recursive: true, force: false });
  }
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, marker), 'Generated by tools/build-static-seo-pages.js\n');
}

function relativeRoot(depth) { return '../'.repeat(depth); }
function nav(prefix) {
  return `<header class="site-header"><div class="container nav-wrap"><a class="brand" href="${prefix}"><span class="brand-mark">BS</span><span>Bite<span>Sparks</span></span></a><button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false">☰</button><nav class="main-nav" aria-label="Primary navigation"><a href="${prefix}">Home</a><a href="${prefix}stories/">Stories</a><a href="${prefix}recipes/">All Recipes</a><a href="${prefix}categories.html">Categories</a><a href="${prefix}categories/quick-and-easy/">Quick &amp; Easy</a><details class="nav-dropdown"><summary>Legal &amp; Privacy <span aria-hidden="true">⌄</span></summary><div class="nav-dropdown-menu"><a href="${prefix}about.html">About</a><a href="${prefix}contact.html">Contact</a><a href="${prefix}privacy.html">Privacy Policy</a><a href="${prefix}terms.html">Terms &amp; Conditions</a><a href="${prefix}disclaimer.html">Disclaimer</a><a href="${prefix}cookie-policy.html">Cookie Policy</a><a href="${prefix}editorial-standards.html">Editorial Standards</a></div></details></nav><a class="saved-link" href="${prefix}favorites.html">♡ Saved</a></div></header>`;
}
function footer(prefix) {
  return `<footer class="site-footer"><div class="container footer-grid"><div><a class="brand footer-brand" href="${prefix}"><span class="brand-mark">BS</span><span>Bite<span>Sparks</span></span></a><p>Simple recipes. Big flavor. Better everyday cooking.</p></div><div><h3>Explore</h3><a href="${prefix}recipes/">All Recipes</a><a href="${prefix}categories.html">Categories</a><a href="${prefix}categories/healthy/">Healthy</a><a href="${prefix}categories/quick-and-easy/">Quick &amp; Easy</a></div><div><h3>Legal &amp; Privacy</h3><a href="${prefix}about.html">About</a><a href="${prefix}contact.html">Contact</a><a href="${prefix}privacy.html">Privacy Policy</a><a href="${prefix}terms.html">Terms &amp; Conditions</a><a href="${prefix}disclaimer.html">Disclaimer</a><a href="${prefix}cookie-policy.html">Cookie Policy</a><a href="${prefix}editorial-standards.html">Editorial Standards</a></div></div><div class="container footer-bottom"><span>© <span id="year"></span> BiteSparks. All rights reserved.</span><span>Made for cooks everywhere.</span></div></footer>`;
}
function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem', position: index + 1, name: item.name, item: item.url
    }))
  };
}
function breadcrumbNav(items) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${items.map((item, index) => {
    const last = index === items.length - 1;
    return `${index ? '<span class="breadcrumb-separator" aria-hidden="true">/</span>' : ''}${last ? `<span aria-current="page">${esc(item.name)}</span>` : `<a href="${esc(item.url)}">${esc(item.name)}</a>`}`;
  }).join('')}</nav>`;
}
function documentShell({ title, description, canonical, prefix, schema, body, image = '', imageAlt = '', breadcrumbs = [], ratingAssets = false, collectionSearchAssets = false, christmasAssets = false }) {
  const ratingHead = ratingAssets ? `<link rel="stylesheet" href="${prefix}assets/css/recipe-ratings.css?v=1">` : '';
  const ratingScript = ratingAssets ? `<script type="module" src="${prefix}assets/js/recipe-ratings.js?v=1"></script>` : '';
  const cardRatingHead = `<link rel="stylesheet" href="${prefix}assets/css/recipe-card-ratings.css?v=1">`;
  const cardRatingScript = `<script defer src="${prefix}assets/js/recipe-card-ratings.js?v=1"></script>`;
  const collectionSearchHead = collectionSearchAssets ? `<link rel="stylesheet" href="${prefix}assets/css/collection-search.css?v=2">` : '';
  const collectionSearchScript = collectionSearchAssets ? `<script defer src="${prefix}assets/js/collection-search.js?v=2"></script>` : '';
  const christmasHead = christmasAssets ? `<link rel="stylesheet" href="${prefix}assets/css/christmas-season.css?v=1">` : '';
  const imageMeta = image ? `<meta property="og:image" content="${esc(image)}"><meta property="og:image:alt" content="${esc(imageAlt || title)}"><meta name="twitter:image" content="${esc(image)}"><meta name="twitter:image:alt" content="${esc(imageAlt || title)}">` : '';
  const breadcrumbMarkup = breadcrumbs.length > 1 ? `<script type="application/ld+json">${JSON.stringify(breadcrumbSchema(breadcrumbs)).replace(/</g, '\\u003c')}</script>` : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${esc(canonical)}"><link rel="icon" href="${prefix}favicon.svg?v=2" type="image/svg+xml"><meta property="og:type" content="article"><meta property="og:site_name" content="BiteSparks"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}">${imageMeta}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><title>${esc(title)}</title><link rel="stylesheet" href="${prefix}assets/css/style.css?v=7"><link rel="stylesheet" href="${prefix}assets/css/brand.css?v=5"><link rel="stylesheet" href="${prefix}assets/css/static-seo.css?v=2"><link rel="stylesheet" href="${prefix}assets/css/recipe-quality-notes.css?v=1">${ratingHead}${cardRatingHead}${collectionSearchHead}${christmasHead}${cookieConsentHead}<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>${breadcrumbMarkup}</head><body>${nav(prefix)}<main>${body}</main>${footer(prefix)}<script src="${prefix}assets/js/static-pages.js?v=4"></script>${ratingScript}${cardRatingScript}${collectionSearchScript}<script src="${prefix}assets/js/analytics.js?v=2"></script>${cookieConsentScript(prefix)}</body></html>`;
}
function assetUrl(value, prefix) { return /^https?:\/\//i.test(String(value)) ? value : `${prefix}${String(value).replace(/^\//, '')}`; }
function recipeSearchText(recipe) {
  return [recipe.title, recipe.category, recipe.course, recipe.country, recipe.cuisine, recipe.description,
    ...(Array.isArray(recipe.tags) ? recipe.tags : []), ...(Array.isArray(recipe.ingredients) ? recipe.ingredients : [])]
    .filter(Boolean).join(' ');
}
function recipeCard(recipe, prefix, searchEnabled = false) {
  const searchData = searchEnabled ? ` data-recipe-search="${esc(recipeSearchText(recipe))}"` : '';
  return `<a class="recipe-card" data-recipe-card="${esc(recipe.id)}"${searchData} href="${prefix}recipes/${encodeURIComponent(recipe.id)}/"><div class="recipe-image"><img src="${esc(assetUrl(recipe.image, prefix))}" alt="${esc(recipe.title)}" loading="lazy" width="900" height="675"></div><p class="eyebrow">${esc(recipe.category)}</p><h3>${esc(recipe.title)}</h3><p>${esc(recipe.description)}</p></a>`;
}
function collectionSearchControls(label, recipes, { christmas = false } = {}) {
  const count = `${recipes.length} recipe${recipes.length === 1 ? '' : 's'}`;
  const labelText = christmas ? 'Search Christmas recipes' : `Search ${label}`;
  const placeholder = christmas ? 'Search Christmas recipes, ingredients, or dishes' : 'Search by recipe, ingredient, cuisine, or tag';
  return `<form class="collection-search" role="search" data-collection-search-form><label for="collection-search-input">${esc(labelText)}</label><input id="collection-search-input" type="search" data-collection-search-input autocomplete="off" placeholder="${esc(placeholder)}"></form><p class="collection-count" data-collection-search-status aria-live="polite">${count}</p><p class="collection-search-empty" data-collection-search-empty hidden>No matching recipes yet. Try another recipe name, ingredient, cuisine, or tag.</p>`;
}
function collectionSearchResults(recipes, prefix) {
  return `<div class="recipe-grid">${recipes.map(recipe => recipeCard(recipe, prefix, true)).join('')}</div>`;
}
function collectionSearch(label, recipes, prefix) {
  return `<section class="section" data-collection-search data-collection-label="${esc(label)}"><div class="container">${collectionSearchControls(label, recipes)}${collectionSearchResults(recipes, prefix)}</div></section>`;
}
function recipeSchema(recipe, canonical) {
  const nutritionDetails = { ...(recipe.nutrition || {}) };
  delete nutritionDetails.calories;
  const nutrition = { '@type': 'NutritionInformation', calories: `${recipe.calories || 0} calories`, ...nutritionDetails };
  const data = {
    '@context': 'https://schema.org', '@type': 'Recipe', name: recipe.title,
    image: [new URL(recipe.image, siteUrl).href], author: { '@type': 'Person', name: 'Thejan Mahakumbura', url: `${siteUrl}about.html` },
    datePublished: recipe.datePublished, description: recipe.description,
    keywords: [recipe.title, recipe.category, recipe.country, recipe.cuisine, ...recipe.tags].filter(Boolean).join(', '),
    prepTime: isoDuration(recipe.prep), cookTime: isoDuration(recipe.cook), totalTime: isoDuration(recipe.total),
    recipeYield: String(recipe.servings || ''), recipeCategory: recipe.category, recipeCuisine: recipe.cuisine,
    recipeIngredient: recipe.ingredients,
    recipeInstructions: recipe.instructions.map((text, index) => ({
      '@type': 'HowToStep',
      name: stepName(text),
      text,
      url: `${canonical}#step-${index + 1}`,
      // Use the same public recipe image already shown on this page. No new
      // media, tracking, or third-party asset is introduced by this markup.
      image: new URL(recipe.image, siteUrl).href
    })),
    nutrition,
    mainEntityOfPage: canonical
  };
  if (recipe.video?.youtubeId) {
    data.video = { '@type': 'VideoObject', name: recipe.video.title || `${recipe.title} video`, description: recipe.video.description || `Video tutorial for ${recipe.title}.`, thumbnailUrl: [recipe.video.thumbnailUrl || `https://i.ytimg.com/vi/${encodeURIComponent(recipe.video.youtubeId)}/hqdefault.jpg`], uploadDate: recipe.video.uploadDate, embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(recipe.video.youtubeId)}`, contentUrl: recipe.video.url || `https://www.youtube.com/watch?v=${encodeURIComponent(recipe.video.youtubeId)}`, publisher: { '@type': 'Organization', name: recipe.video.channel || 'YouTube', sameAs: recipe.video.channelUrl || 'https://www.youtube.com/' } };
  }
  return data;
}
function relatedFor(recipe, recipes) {
  return recipes.filter(item => item.id !== recipe.id && (item.category === recipe.category || item.country === recipe.country || item.tags.some(tag => recipe.tags.includes(tag)))).slice(0, 3);
}
function editorialBlock(recipe) {
  const groups = [recipe.tips, recipe.commonMistakes, recipe.substitutions, recipe.storage];
  if (groups.some(items => !Array.isArray(items) || !items.length)) return '';
  const section = (title, items, icon) => `<section class="editorial-card"><h3>${icon} ${title}</h3><ul>${(Array.isArray(items) ? items : []).map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>`;
  return `<section class="recipe-editorial"><div class="section-head"><div><p class="eyebrow">HELPFUL NOTES</p><h2>Tips, Substitutions & Storage</h2><p class="editorial-lead">Extra guidance to help you get a reliable result, avoid common problems, and know what to do with leftovers.</p></div></div><div class="editorial-grid">${section('Recipe Tips', recipe.tips, '✓')}${section('Common Mistakes', recipe.commonMistakes, '!')}${section('Substitutions', recipe.substitutions, '↔')}${section('Storage & Reheating', recipe.storage, '⌂')}</div></section>`;
}
function recipeFocus(recipe) {
  const tip = Array.isArray(recipe.tips) ? recipe.tips[0] : '';
  const mistake = Array.isArray(recipe.commonMistakes) ? recipe.commonMistakes[0] : '';
  if (!tip || !mistake) return '';
  const variants = [
    `Kitchen note: ${tip} A common setback is ${mistake}`,
    `Cook’s focus: ${tip} Keep this in mind too: ${mistake}`,
    `Before you begin: ${tip} To avoid a common problem, remember: ${mistake}`,
    `Practical cooking note: ${tip} One thing to watch for is ${mistake}`
  ];
  const index = [...recipe.id].reduce((sum, character) => sum + character.charCodeAt(0), 0) % variants.length;
  return `<aside class="recipe-focus"><p class="eyebrow">KITCHEN NOTE</p><p>${esc(variants[index])}</p></aside>`;
}
function recipePage(recipe, recipes, guide) {
  const prefix = relativeRoot(2);
  const canonical = `${siteUrl}recipes/${encodeURIComponent(recipe.id)}/`;
  const recipeImage = new URL(recipe.image, siteUrl).href;
  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    { name: 'All Recipes', url: `${siteUrl}recipes/` },
    { name: recipe.title, url: canonical }
  ];
  const categories = [...new Set([recipe.category, recipe.course === 'Lunch' ? recipe.course : null, recipe.country, ...recipe.tags].filter(category => staticCategoryNames.has(category)))].slice(0, 5);
  const video = recipe.video?.youtubeId ? `<section class="recipe-video"><div class="section-head"><h2>Watch the tutorial</h2></div><div class="video-frame"><iframe src="https://www.youtube.com/embed/${encodeURIComponent(recipe.video.youtubeId)}" title="${esc(recipe.video.title || `${recipe.title} video tutorial`)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p class="video-credit">Video: <a href="${esc(recipe.video.url || `https://www.youtube.com/watch?v=${recipe.video.youtubeId}`)}" rel="noopener noreferrer">${esc(recipe.video.channel || 'YouTube')}</a></p></section>` : '';
  const related = relatedFor(recipe, recipes);
  const rating = `<section class="recipe-rating" data-recipe-rating="${esc(recipe.id)}" aria-labelledby="recipe-rating-title"><p class="eyebrow">READER RATING</p><h2 id="recipe-rating-title">Rate this recipe</h2><p class="recipe-rating-summary" data-rating-summary aria-live="polite">Loading reader ratings…</p><div class="rating-stars" role="radiogroup" aria-label="Choose a rating from 1 to 5 stars">${[1, 2, 3, 4, 5].map(value => `<button type="button" class="rating-star" data-rating-value="${value}" role="radio" aria-checked="false" aria-label="${value} out of 5 stars">★</button>`).join('')}</div><p class="rating-status" data-rating-status aria-live="polite">Choose a rating to begin.</p><div class="rating-verification" data-rating-verify hidden><p>A quick security check helps keep reader ratings genuine.</p><div data-turnstile-container></div></div><button class="btn btn-dark rating-submit" type="button" data-rating-submit disabled>Submit rating</button><p class="rating-disclosure">Ratings are submitted voluntarily. One current rating is saved per browser for each recipe.</p></section>`;
  const body = `<div class="breadcrumbs-wrap">${breadcrumbNav(breadcrumbs)}</div><section class="recipe-hero"><div><p class="eyebrow">${esc(recipe.category)} · ${esc(recipe.difficulty || 'Easy')}</p><h1>${esc(recipe.title)}</h1><p class="lead">${esc(recipe.description)}</p>${recipeFocus(recipe)}<p class="recipe-published-date">Published <time datetime="${esc(recipe.datePublished)}">${esc(recipe.datePublished)}</time></p><div class="recipe-meta"><span>⏱ ${displayDuration(recipe.total)}</span><span>🍽 ${esc(recipe.servings)} servings</span><span>🔥 ${esc(recipe.calories)} cal</span></div><div class="recipe-taxonomy-chips" aria-label="Recipe categories">${categories.map(category => `<a class="recipe-taxonomy-chip" href="${prefix}categories/${slugify(category)}/">${esc(category)}</a>`).join('')}</div><div class="recipe-actions"><a class="btn btn-primary" href="#recipe-card">↓ Jump to recipe</a><button class="btn btn-outline" type="button" data-save-recipe="${esc(recipe.id)}">♡ Save recipe</button><button class="btn btn-outline" type="button" onclick="window.print()">Print</button>${guide ? `<a class="btn btn-outline" href="${prefix}guides/${encodeURIComponent(guide.id)}/">Read the full guide</a>` : ''}</div></div><img class="detail-image" src="${esc(assetUrl(recipe.image, prefix))}" alt="${esc(recipe.title)}" width="900" height="675"></section>${video}<article id="recipe-card" class="recipe-layout"><div><h2>Ingredients</h2><ul class="ingredients">${recipe.ingredients.map(item => `<li>${esc(item)}</li>`).join('')}</ul><h2>Instructions</h2><p class="instruction-intro">Follow each step in order. The directions below are written so a beginner can understand what to do, what to look for, and when to move on to the next step.</p><ol class="instructions">${recipe.instructions.map((item, index) => `<li id="step-${index + 1}"><strong>Step ${index + 1}.</strong><span>${esc(item)}</span></li>`).join('')}</ol></div><aside class="recipe-box"><p class="eyebrow">RECIPE CARD</p><h2>${esc(recipe.title)}</h2><div class="stats"><span><b>Prep</b>${displayDuration(recipe.prep)}</span><span><b>Cook</b>${displayDuration(recipe.cook)}</span><span><b>Total</b>${displayDuration(recipe.total)}</span><span><b>Servings</b>${esc(recipe.servings)}</span></div><h3>Nutrition</h3><p>${esc(recipe.calories)} calories · Nutrition values are estimates and may vary by ingredients and portions.</p><p class="recipe-author">Author: Thejan Mahakumbura</p><button class="btn btn-dark" type="button" onclick="window.print()">Print recipe</button></aside></article>${rating}${editorialBlock(recipe)}<section class="section related"><div class="section-head"><h2>You might also like</h2></div><div class="recipe-grid">${related.map(item => recipeCard(item, prefix)).join('')}</div></section>`;
  return documentShell({ title: `${recipe.title} Recipe | BiteSparks`, description: recipe.description, canonical, prefix, schema: recipeSchema(recipe, canonical), body, image: recipeImage, imageAlt: recipe.title, breadcrumbs, ratingAssets: true });
}
function categoryPage(category, definition, recipes) {
  const prefix = relativeRoot(2);
  const categoryRecipes = recipes.filter(recipe => recipe.category === category || (category === 'Lunch' && recipe.course === 'Lunch') || recipe.country === category || recipe.tags.includes(category));
  const canonical = `${siteUrl}categories/${slugify(category)}/`;
  const label = definition.label || category;
  const breadcrumbs = [{ name: 'Home', url: siteUrl }, { name: 'Categories', url: `${siteUrl}categories.html` }, { name: label, url: canonical }];
  const christmasHub = category === 'Christmas' ? `<section data-collection-search data-collection-label="${esc(label)}"><section class="section christmas-top-search"><div class="container">${collectionSearchControls(label, categoryRecipes, { christmas: true })}</div></section>${christmasHubSections(categoryRecipes, prefix)}<section class="section"><div class="container">${collectionSearchResults(categoryRecipes, prefix)}</div></section></section>` : '';
  const body = `<div class="breadcrumbs-wrap">${breadcrumbNav(breadcrumbs)}</div><section class="page-head"><div class="container"><p class="eyebrow">RECIPE COLLECTION</p><h1>${esc(label)}</h1><p>${esc(definition.description || `Browse ${category.toLowerCase()} recipes with practical ingredients, timing, and step-by-step instructions.`)}</p></div></section>${christmasHub || collectionSearch(`${label} recipes`, categoryRecipes, prefix)}`;
  const schema = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${label} Recipes | BiteSparks`, description: definition.description || '', url: canonical, mainEntity: { '@type': 'ItemList', itemListElement: categoryRecipes.map((recipe, index) => ({ '@type': 'ListItem', position: index + 1, name: recipe.title, url: `${siteUrl}recipes/${recipe.id}/` })) } };
  const categoryImage = categoryRecipes[0] ? new URL(categoryRecipes[0].image, siteUrl).href : '';
  return documentShell({ title: `${label} Recipes | BiteSparks`, description: definition.description || `Browse ${category.toLowerCase()} recipes on BiteSparks.`, canonical, prefix, schema, body, image: categoryImage, imageAlt: `${label} recipes`, breadcrumbs, collectionSearchAssets: true, christmasAssets: category === 'Christmas' });
}

function christmasHubSections(recipes, prefix) {
  const byId = new Map(recipes.map(recipe => [recipe.id, recipe]));
  const cards = ids => ids.map(id => byId.get(id)).filter(Boolean).map(recipe => recipeCard(recipe, prefix)).join('');
  const section = (eyebrow, title, description, ids) => {
    const content = cards(ids);
    return content ? `<section class="section christmas-hub-section"><div class="container"><div class="section-head"><div><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2><p class="christmas-hub-copy">${esc(description)}</p></div></div><div class="recipe-grid">${content}</div></div></section>` : '';
  };
  return `<section class="section section-soft christmas-hub-intro"><div class="container"><div class="christmas-hub-intro-grid"><div><p class="eyebrow">HOLIDAY MENU PLANNING</p><h2>Christmas recipes for a relaxed, memorable table</h2><p>Browse festive mains, make-ahead comfort food, sweet bakes, and easy morning favorites. Save the recipes that fit your gathering, or search for an ingredient or dish above.</p></div><ul class="christmas-hub-checklist"><li>Plan a festive main</li><li>Add a make-ahead favorite</li><li>Finish with a seasonal sweet</li></ul></div></div></section>${section('FESTIVE MAINS', 'Christmas dinner favorites', 'Comforting centerpiece recipes for a holiday meal shared around the table.', ['beef-wellington', 'maple-glazed-ham', 'pork-loin-roast'])}${section('MAKE-AHEAD COMFORT', 'Warm dishes for gathering days', 'Practical bakes and comforting classics that work well for feeding family and friends.', ['baked-mac-and-cheese', 'classic-chicken-pot-pie', 'sausage-casserole'])}${section('HOLIDAY BAKING', 'Christmas sweets and bakes', 'Traditional puddings, spiced cookies, and sweet treats for sharing or gifting.', ['christmas-pudding', 'mince-pies', 'gingerbread-cookies'])}${section('CHRISTMAS MORNING', 'Easy breakfast ideas', 'Cozy breakfast and brunch options for a slower holiday morning.', ['cinnamon-rolls', 'breakfast-casserole', 'sausage-breakfast-casserole'])}`;
}
function allRecipesPage(recipes) {
  const prefix = relativeRoot(1);
  const canonical = `${siteUrl}recipes/`;
  const breadcrumbs = [{ name: 'Home', url: siteUrl }, { name: 'All Recipes', url: canonical }];
  const body = `<div class="breadcrumbs-wrap">${breadcrumbNav(breadcrumbs)}</div><section class="page-head"><div class="container"><p class="eyebrow">THE RECIPE COLLECTION</p><h1>All Recipes</h1><p>Browse ${recipes.length} BiteSparks recipes with clear ingredients, timing, and beginner-friendly instructions.</p></div></section>${collectionSearch('all recipes', recipes, prefix)}`;
  const schema = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'All Recipes | BiteSparks', url: canonical, mainEntity: { '@type': 'ItemList', itemListElement: recipes.map((recipe, index) => ({ '@type': 'ListItem', position: index + 1, name: recipe.title, url: `${siteUrl}recipes/${recipe.id}/` })) } };
  const listingImage = recipes[0] ? new URL(recipes[0].image, siteUrl).href : '';
  return documentShell({ title: 'All Recipes | BiteSparks', description: `Browse ${recipes.length} BiteSparks recipes by meal, main ingredient, dish type, cuisine, and lifestyle.`, canonical, prefix, schema, body, image: listingImage, imageAlt: 'BiteSparks recipes', breadcrumbs, collectionSearchAssets: true });
}
function sitemap(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${esc(url)}</loc><changefreq>weekly</changefreq><priority>${url.includes('/recipes/') ? '0.8' : '0.7'}</priority></url>`).join('\n')}\n</urlset>\n`;
}

function readGuides() {
  const source = path.join(root, 'data', 'guides.json');
  if (!fs.existsSync(source)) return [];
  return readJson('data/guides.json').guides || [];
}
function guideUrls(guides) {
  return guides.length ? ['guides/', ...guides.map(guide => `guides/${encodeURIComponent(guide.id)}/`)] : [];
}
function guidePage(guide, recipe) {
  const prefix = relativeRoot(2);
  const canonical = `${siteUrl}guides/${encodeURIComponent(guide.id)}/`;
  const recipeCanonical = `${siteUrl}recipes/${encodeURIComponent(recipe.id)}/`;
  const image = new URL(recipe.image, siteUrl).href;
  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    { name: 'Recipe Guides', url: `${siteUrl}guides/` },
    { name: guide.headline, url: canonical }
  ];
  const nutrition = recipe.nutrition || {};
  const nutritionRows = [
    ['Calories', `${recipe.calories} kcal`],
    ['Protein', nutrition.protein], ['Carbohydrates', nutrition.carbohydrates],
    ['Fat', nutrition.fat], ['Fiber', nutrition.fiber],
    ['Sugar', nutrition.sugar], ['Sodium', nutrition.sodium]
  ].filter(([, value]) => value);
  const sections = guide.sections.map(section => `<section><h2>${esc(section.heading)}</h2>${section.paragraphs.map(text => `<p>${esc(text)}</p>`).join('')}</section>`).join('');
  const faq = guide.faq.map(item => `<section class="editorial-card"><h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p></section>`).join('');
  const sources = guide.sources.map(source => `<li><a href="${esc(source.url)}" rel="noopener noreferrer">${esc(source.label)}</a></li>`).join('');
  const body = `<div class="breadcrumbs-wrap">${breadcrumbNav(breadcrumbs)}</div><section class="recipe-hero"><div><p class="eyebrow">${esc(guide.eyebrow)}</p><h1>${esc(guide.headline)}</h1>${guide.intro.map(text => `<p class="lead">${esc(text)}</p>`).join('')}<p class="recipe-published-date">By ${esc(guide.author)} · Published <time datetime="${esc(guide.datePublished)}">${esc(guide.datePublished)}</time></p><div class="recipe-actions"><a class="btn btn-primary" href="${prefix}recipes/${encodeURIComponent(recipe.id)}/">Get the full ${esc(recipe.title)} recipe</a><a class="btn btn-outline" href="${prefix}stories/${encodeURIComponent(recipe.id)}/">Watch the ${esc(recipe.title)} story</a></div></div><img class="detail-image" src="${esc(image)}" alt="${esc(recipe.title)}" width="900" height="675"></section><article class="recipe-layout"><div>${sections}<section><h2>Nutrition per serving</h2><p>Estimated values for one serving of the BiteSparks ${esc(recipe.title)} recipe (${esc(recipe.servings)} servings). Nutrition figures are estimates and vary with ingredients and portions.</p><table><tbody>${nutritionRows.map(([label, value]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table></section><section><h2>Frequently asked questions</h2><div class="editorial-grid">${faq}</div></section><section><h2>Sources</h2><p>Historical and food-safety statements in this guide were checked against the sources below. The writing is original to BiteSparks.</p><ul>${sources}</ul></section><section><h2>Cook it now</h2><p>Ready to make it? The full recipe has exact ingredients, timings and step-by-step instructions, and it sits in our <a href="${prefix}categories/italy/">Italy collection</a> and <a href="${prefix}categories/pasta/">Pasta collection</a> if you want to keep exploring.</p><p><a class="btn btn-primary" href="${prefix}recipes/${encodeURIComponent(recipe.id)}/">Get the full ${esc(recipe.title)} recipe</a></p></section></div></article>`;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, image: [image], author: { '@type': 'Person', name: guide.author, url: `${siteUrl}about.html` }, datePublished: guide.datePublished, mainEntityOfPage: canonical, about: { '@type': 'Thing', name: recipe.title, url: recipeCanonical } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: guide.faq.map(item => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })) }
  ];
  return documentShell({ title: `${guide.title} | BiteSparks`, description: guide.description, canonical, prefix, schema, body, image, imageAlt: recipe.title, breadcrumbs });
}
function guidesLandingPage(guides, recipes) {
  const prefix = relativeRoot(1);
  const canonical = `${siteUrl}guides/`;
  const byId = new Map(recipes.map(recipe => [recipe.id, recipe]));
  const breadcrumbs = [{ name: 'Home', url: siteUrl }, { name: 'Recipe Guides', url: canonical }];
  const cards = guides.map(guide => {
    const recipe = byId.get(guide.recipeId);
    return `<a class="recipe-card" href="${prefix}guides/${encodeURIComponent(guide.id)}/"><div class="recipe-image"><img src="${esc(new URL(recipe.image, siteUrl).href)}" alt="${esc(recipe.title)}" loading="lazy" width="900" height="675"></div><p class="eyebrow">RECIPE GUIDE</p><h3>${esc(guide.headline)}</h3><p>${esc(guide.description)}</p></a>`;
  }).join('');
  const body = `<div class="breadcrumbs-wrap">${breadcrumbNav(breadcrumbs)}</div><section class="page-head"><div class="container"><p class="eyebrow">BITESPARKS GUIDES</p><h1>Recipe Guides</h1><p>Deep-dive companions to BiteSparks recipes: history, technique, common mistakes, nutrition and storage, researched and written to help you cook with confidence.</p></div></section><section class="section"><div class="container"><div class="recipe-grid">${cards}</div></div></section>`;
  const schema = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Recipe Guides | BiteSparks', description: 'Deep-dive BiteSparks recipe guides covering history, technique, common mistakes, nutrition and storage.', url: canonical, mainEntity: { '@type': 'ItemList', itemListElement: guides.map((guide, index) => ({ '@type': 'ListItem', position: index + 1, name: guide.title, url: `${siteUrl}guides/${guide.id}/` })) } };
  const first = guides[0] ? byId.get(guides[0].recipeId) : null;
  return documentShell({ title: 'Recipe Guides | BiteSparks', description: 'Deep-dive BiteSparks recipe guides covering history, technique, common mistakes, nutrition and storage.', canonical, prefix, schema, body, image: first ? new URL(first.image, siteUrl).href : '', imageAlt: 'BiteSparks recipe guides', breadcrumbs });
}
function storyUrls() {
  const source = path.join(root, 'data', 'web-stories.json');
  if (!fs.existsSync(source)) return [];
  const stories = readJson('data/web-stories.json').stories || [];
  return ['stories/', ...stories.map(story => `stories/${encodeURIComponent(story.id)}/`)];
}

(async () => {
  const recipes = await catalogFromRuntimeLoader();
  const ids = new Set(recipes.map(recipe => recipe.id));
  if (ids.size !== recipes.length || !recipes.length) throw new Error('Published recipe IDs must be unique and non-empty.');
  for (const recipe of recipes) {
    if (!recipe.title || !recipe.description || !recipe.ingredients.length || !recipe.instructions.length || (!videoOptional(recipe) && !recipe.video?.youtubeId)) throw new Error(`Recipe ${recipe.id} is incomplete for static publishing.`);
  }
  const taxonomy = readJson('data/category-taxonomy.json');
  const guides = readGuides();
  const guideByRecipe = new Map(guides.map(guide => [guide.recipeId, guide]));
  for (const guide of guides) {
    if (!ids.has(guide.recipeId)) throw new Error(`Guide ${guide.id} references missing recipe ${guide.recipeId}.`);
  }
  prepareOutput('recipes');
  prepareOutput('categories');
  for (const recipe of recipes) {
    const directory = path.join(root, 'recipes', recipe.id);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'index.html'), recipePage(recipe, recipes, guideByRecipe.get(recipe.id)));
  }
  fs.writeFileSync(path.join(root, 'recipes', 'index.html'), allRecipesPage(recipes));
  for (const [category, definition] of Object.entries(taxonomy.categories)) {
    const directory = path.join(root, 'categories', slugify(category));
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'index.html'), categoryPage(category, definition, recipes));
  }
  if (guides.length) {
    prepareOutput('guides');
    const byId = new Map(recipes.map(recipe => [recipe.id, recipe]));
    for (const guide of guides) {
      const directory = path.join(root, 'guides', guide.id);
      fs.mkdirSync(directory, { recursive: true });
      fs.writeFileSync(path.join(directory, 'index.html'), guidePage(guide, byId.get(guide.recipeId)));
    }
    fs.writeFileSync(path.join(root, 'guides', 'index.html'), guidesLandingPage(guides, recipes));
  }
  const staticPages = ['','recipes/','categories.html','about.html','contact.html','privacy.html','terms.html','disclaimer.html','cookie-policy.html','editorial-standards.html'];
  const categoryUrls = Object.keys(taxonomy.categories).map(category => `categories/${slugify(category)}/`);
  const recipeUrls = recipes.map(recipe => `recipes/${recipe.id}/`);
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap([...staticPages, ...storyUrls(), ...guideUrls(guides), ...categoryUrls, ...recipeUrls].map(value => new URL(value, siteUrl).href)));
  console.log(`STATIC SEO OK: generated ${recipes.length} recipe pages and ${categoryUrls.length} category pages.`);
})().catch(error => { console.error(`Static SEO build failed: ${error.message}`); process.exitCode = 1; });
