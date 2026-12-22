(() => {
  const nativeFetch = window.fetch.bind(window);
  const batches = {
    '/data/recipes.json': ['data/recipes-batch-01.json', 'data/recipes-batch-02.json', 'data/recipes-batch-03.json', 'data/recipes-batch-04.json', 'data/recipes-batch-05.json', 'data/recipes-batch-06.json', 'data/recipes-batch-07.json', 'data/recipes-batch-08.json', 'data/recipes-batch-09.json', 'data/recipes-batch-10.json', 'data/recipes-batch-11.json', 'data/recipes-batch-12.json', 'data/recipes-batch-13.json', 'data/recipes-batch-14.json', 'data/recipes-batch-15.json', 'data/recipes-batch-16.json', 'data/recipes-batch-17.json', 'data/recipes-batch-18.json', 'data/recipes-batch-19.json', 'data/recipes-batch-20.json', 'data/recipes-batch-21.json', 'data/recipes-batch-22.json', 'data/recipes-batch-23.json', 'data/recipes-batch-24.json', 'data/recipes-batch-25.json', 'data/recipes-batch-26.json', 'data/recipes-batch-27.json', 'data/recipes-batch-28.json', 'data/recipes-batch-29.json', 'data/recipes-batch-30.json', 'data/recipes-batch-31.json', 'data/recipes-batch-32.json', 'data/recipes-batch-33.json', 'data/recipes-batch-34.json', 'data/recipes-batch-35.json', 'data/recipes-batch-36.json', 'data/recipes-batch-37.json', 'data/recipes-batch-38.json', 'data/recipes-batch-39.json'],
    '/data/videos.json': ['data/videos-batch-01.json', 'data/videos-batch-02.json', 'data/videos-batch-03.json', 'data/videos-batch-04.json', 'data/videos-batch-05.json', 'data/videos-batch-06.json', 'data/videos-batch-07.json', 'data/videos-batch-08.json', 'data/videos-batch-09.json', 'data/videos-batch-10.json', 'data/videos-batch-11.json', 'data/videos-batch-12.json', 'data/videos-batch-13.json', 'data/videos-batch-14.json', 'data/videos-batch-15.json', 'data/videos-batch-16.json', 'data/videos-batch-17.json', 'data/videos-batch-18.json', 'data/videos-batch-19.json', 'data/videos-batch-20.json', 'data/videos-batch-21.json', 'data/videos-batch-22.json', 'data/videos-batch-23.json', 'data/videos-batch-24.json', 'data/videos-batch-26.json', 'data/videos-batch-27.json', 'data/videos-batch-28.json', 'data/videos-batch-29.json', 'data/videos-batch-30.json', 'data/videos-batch-31.json', 'data/videos-batch-32.json', 'data/videos-batch-33.json', 'data/videos-batch-34.json', 'data/videos-batch-35.json', 'data/videos-batch-36.json', 'data/videos-batch-37.json', 'data/videos-batch-38.json', 'data/videos-batch-39.json']
  };
  const cache = new Map();
  const publishedBatchCategories = {
    'honey-glazed-chicken-breast': 'Chicken', 'classic-family-meatloaf': 'Dinner', 'baked-mac-and-cheese': 'Dinner', 'easy-lasagna': 'Dinner', 'air-fryer-chicken-wings': 'Chicken', 'golden-baked-pork-chops': 'Dinner', 'old-fashioned-beef-stew': 'Dinner', 'ground-beef-tacos': 'Dinner', 'spaghetti-and-meatballs': 'Dinner', 'fluffy-buttermilk-pancakes': 'Breakfast', 'classic-banana-bread': 'Breakfast', 'easy-sugar-cookies': 'Dessert', 'awesome-slow-cooker-pot-roast': 'Dinner', 'classic-chicken-pot-pie': 'Dinner', 'southern-fried-chicken': 'Chicken', 'buffalo-chicken-dip': 'Appetizer', 'chicken-alfredo': 'Pasta', 'chicken-parmesan': 'Chicken', 'chicken-enchiladas': 'Dinner', 'chicken-fajitas': 'Chicken', 'chicken-caesar-salad': 'Salad', 'chicken-noodle-soup': 'Soup', 'chicken-fried-rice': 'Dinner', 'classic-chocolate-chip-cookies': 'Dessert', 'chicken-and-rice-casserole': 'Dinner', 'chicken-bacon-ranch-casserole': 'Dinner', 'bbq-chicken': 'Chicken', 'chicken-fried-steak': 'Beef', 'chicken-and-dumplings': 'Dinner', 'chicken-marsala': 'Chicken', 'chicken-piccata': 'Chicken', 'chicken-parmesan-casserole': 'Dinner', 'creamy-tuscan-chicken': 'Chicken', 'marry-me-chicken': 'Chicken', 'classic-cheeseburger': 'Beef', 'smash-burgers': 'Beef', 'beef-stroganoff': 'Beef', 'classic-beef-chili': 'Beef', 'chili-mac': 'Beef', 'beef-enchiladas': 'Beef', 'beef-burritos': 'Beef', 'beef-fajitas': 'Beef', 'philly-cheesesteak': 'Beef', 'french-dip-sandwiches': 'Beef', 'sloppy-joes': 'Beef', 'salisbury-steak': 'Beef', 'salisbury-steak-meatballs': 'Beef', 'beef-and-broccoli': 'Beef', 'korean-beef-bowls': 'Beef', 'ground-beef-casserole': 'Beef', 'beef-nachos': 'Beef', 'beef-quesadillas': 'Beef', 'steak-bites': 'Beef', 'garlic-butter-steak': 'Beef', 'pulled-pork': 'Pork', 'bbq-ribs': 'Pork', 'baby-back-ribs': 'Pork', 'pork-tenderloin': 'Pork', 'pork-carnitas': 'Pork', 'pork-belly': 'Pork', 'pork-loin-roast': 'Pork', 'sausage-and-peppers': 'Pork', 'biscuits-and-gravy': 'Breakfast', 'ham-and-cheese-casserole': 'Pork',
    'french-toast': 'Breakfast', 'cinnamon-french-toast': 'Breakfast', 'breakfast-burritos': 'Breakfast', 'breakfast-casserole': 'Breakfast', 'sausage-breakfast-casserole': 'Breakfast', 'eggs-benedict': 'Breakfast', 'hash-browns': 'Breakfast', 'home-fries': 'Breakfast', 'breakfast-tacos': 'Breakfast',
    'tomato-soup': 'Soup', 'creamy-tomato-soup': 'Soup', 'potato-soup': 'Soup', 'broccoli-cheddar-soup': 'Soup', 'clam-chowder': 'Soup', 'chicken-tortilla-soup': 'Soup', 'taco-soup': 'Soup', 'french-onion-soup': 'Soup', 'beef-barley-soup': 'Soup', 'split-pea-soup': 'Soup',
    'apple-pie': 'Dessert', 'pumpkin-pie': 'Dessert', 'pecan-pie': 'Dessert', 'key-lime-pie': 'Dessert', 'cheesecake': 'Dessert', 'new-york-cheesecake': 'Dessert', 'carrot-cake': 'Dessert', 'red-velvet-cake': 'Dessert', 'brownies': 'Dessert', 'blondies': 'Dessert', 'vanilla-cake': 'Dessert',
    'apple-crisp': 'Dessert', 'peach-cobbler': 'Dessert', 'blueberry-muffins': 'Dessert', 'chocolate-chip-muffins': 'Dessert', 'cinnamon-rolls': 'Dessert', 'banana-pudding': 'Dessert', 'chocolate-fudge': 'Dessert', 'peanut-butter-cookies': 'Dessert',
    'canadian-pancakes': 'Breakfast', 'blueberry-pancakes': 'Breakfast', 'maple-french-toast': 'Breakfast', 'saskatoon-berry-pie': 'Dessert', 'date-squares': 'Dessert', 'gingerbread-cookies': 'Dessert', 'maple-cookies': 'Dessert', 'blueberry-grunt': 'Dessert', 'strawberry-rhubarb-crisp': 'Dessert',
    'air-fryer-french-fries': 'Appetizer', 'air-fryer-chicken-breast': 'Chicken', 'air-fryer-salmon': 'Seafood', 'air-fryer-steak': 'Beef', 'air-fryer-mozzarella-sticks': 'Appetizer', 'one-pot-chicken-pasta': 'Pasta', 'one-pot-taco-pasta': 'Dinner', 'slow-cooker-chicken': 'Chicken', 'slow-cooker-chili': 'Beef', 'slow-cooker-pulled-pork': 'Pork',
    'chicken-tikka-masala': 'Chicken', 'chicken-curry': 'Chicken', 'beef-wellington': 'Beef', 'steak-and-kidney-pie': 'Beef', 'cottage-pie': 'Beef', 'shepherds-pie': 'Dinner', 'lancashire-hotpot': 'Dinner', 'beef-and-ale-pie': 'Beef', 'chicken-and-leek-pie': 'Chicken', 'fish-pie': 'Seafood',
    'apple-crumble': 'Dessert', 'eton-mess': 'Dessert', 'victoria-sponge': 'Dessert', 'bakewell-tart': 'Dessert', 'lemon-drizzle-cake': 'Dessert', 'scones': 'Dessert', 'christmas-pudding': 'Dessert', 'mince-pies': 'Dessert', 'treacle-tart': 'Dessert', 'rice-pudding': 'Dessert', 'bread-and-butter-pudding': 'Dessert', 'chicken-balti': 'Chicken', 'beef-madras': 'Beef',
    'lamb-curry': 'Dinner', 'sausage-casserole': 'Pork', 'bubble-and-squeak': 'Breakfast', 'welsh-rarebit': 'Appetizer', 'scotch-eggs': 'Appetizer', 'full-english-breakfast': 'Breakfast', 'kedgeree': 'Breakfast', 'fish-and-chips': 'Seafood', 'coronation-chicken': 'Chicken', 'ploughmans-lunch': 'Dinner', 'bread-pudding': 'Dessert', 'sticky-toffee-pudding': 'Dessert',
    'cornish-pasty': 'Dinner', 'sausage-and-mash': 'Pork', 'bangers-and-mash': 'Pork', 'toad-in-the-hole': 'Pork', 'beef-roast-dinner': 'Beef', 'sunday-roast-chicken': 'Chicken', 'yorkshire-pudding': 'Appetizer', 'beef-stew': 'Beef', 'irish-style-stew': 'Dinner', 'chicken-korma': 'Chicken',
    'maple-glazed-ham': 'Pork', 'salmon-cakes': 'Seafood', 'salmon-chowder': 'Soup', 'seafood-chowder': 'Soup', 'french-canadian-pea-soup': 'Soup', 'canadian-chicken-pot-pie': 'Chicken', 'tourtiere-meat-pie': 'Pork', 'canadian-roast-beef': 'Beef', 'canadian-meatloaf': 'Beef',
    'poutine': 'Dinner', 'nanaimo-bars': 'Dessert', 'butter-tarts': 'Dessert', 'montreal-smoked-meat-sandwich': 'Beef', 'montreal-bagels': 'Breakfast', 'peameal-bacon-sandwich': 'Pork', 'canadian-sausage-breakfast-casserole': 'Breakfast', 'maple-glazed-salmon': 'Seafood', 'maple-chicken': 'Chicken', 'caesar-salad': 'Salad',
    'chicken-parmigiana': 'Chicken', 'chicken-schnitzel': 'Chicken', 'beef-pie': 'Beef', 'meat-pie': 'Beef', 'sausage-rolls': 'Pork', 'lamb-shanks': 'Dinner', 'steak-sandwich': 'Beef', 'prawn-cocktail': 'Appetizer', 'shrimp-cocktail': 'Appetizer',
    'pavlova': 'Dessert', 'lamingtons': 'Dessert', 'anzac-biscuits': 'Dessert', 'fairy-bread': 'Appetizer', 'tim-tam-cheesecake': 'Dessert', 'caramel-slice': 'Dessert', 'neenish-tarts': 'Dessert', 'lamington-cake': 'Dessert', 'hot-cross-buns': 'Breakfast', 'australian-damper': 'Breakfast', 'chicken-tray-bake': 'Chicken', 'slow-cooker-lamb': 'Dinner', 'australian-beef-burger': 'Beef',
    'monster-face-pie':'Dinner','finger-cheese-sticks':'Appetizer','zombie-meatloaf':'Beef','monster-hand-ham-cheese-board':'Appetizer','sausage-monster-board':'Appetizer','wrapped-cheese-ball':'Appetizer','edible-red-party-sauce':'Dessert','deviled-egg-eyeballs':'Appetizer','pizza-skulls':'Appetizer','spooky-baked-brie':'Appetizer','ratloaf-meatloaf':'Dinner','chocolate-mice':'Dessert','black-bat-chicken-wings':'Appetizer','mini-monster-meatloaf-bites':'Dinner','monster-cheese-ball':'Appetizer','jack-o-lantern-stuffed-peppers':'Dinner','witch-hat-dippers':'Appetizer','jack-o-lantern-beef-hand-pies':'Dinner','spooky-calzone-snake':'Dinner','octodogs':'Appetizer','hot-dog-mummies':'Appetizer','mummy-pizza':'Dinner','spider-hot-dogs':'Appetizer','mini-meatloaf-ghosts':'Dinner','mummy-jalapeno-poppers':'Appetizer','shrimp-cocktail-brain-dip':'Appetizer','mummified-meatballs-potato-coffins':'Appetizer','crescent-mummy-hot-dogs':'Appetizer','pumpkin-sloppy-joes':'Dinner','spider-deviled-eggs':'Appetizer',
    'german-chicken-schnitzel':'Chicken','wiener-schnitzel':'Dinner','jagerschnitzel':'Pork','currywurst':'Pork','bratwurst-with-sauerkraut':'Pork','sauerbraten':'Beef','german-beef-rouladen':'Beef','schweinebraten':'Pork','schweinshaxe':'Pork','kartoffelpuffer':'Appetizer','bratkartoffeln':'Appetizer','german-potato-salad':'Salad','braised-german-sauerkraut':'Appetizer','german-potato-soup':'Soup','erbsensuppe':'Soup','peanut-butter-blossom-cookies':'Dessert','chocolate-peanut-butter-balls':'Dessert','christmas-spritz-cookies':'Dessert','homemade-eggnog':'Dessert','soft-gingerbread-cookies':'Dessert','christmas-sugar-cookies-royal-icing':'Dessert','glazed-christmas-ham':'Pork','make-ahead-green-bean-casserole':'Dinner','spaghetti-carbonara':'Pasta',
    'spinach-artichoke-dip':'Appetizer','baked-brie-with-honey':'Appetizer','cocktail-meatballs':'Appetizer','jalapeno-poppers':'Appetizer','tomato-bruschetta':'Appetizer','mini-quiches':'Appetizer','bacon-wrapped-dates':'Appetizer','chocolate-fondue':'Dessert','sparkling-party-punch':'Quick & Easy','tiramisu':'Dessert',
    'orange-chicken':'Chicken','chicken-spaghetti':'Pasta','savory-ground-chicken-skillet':'Chicken','chicken-shawarma':'Chicken','juicy-shredded-chicken':'Chicken','tuscan-chicken':'Chicken','chipotle-chicken':'Chicken','easy-chicken-pot-pie':'Chicken','lemon-chicken':'Chicken','creamy-chicken-pasta':'Pasta','herb-butter-chicken-breast':'Chicken','crispy-baked-chicken-legs':'Chicken','homemade-chicken-stock':'Soup','golden-chicken-thighs':'Chicken','instant-pot-salsa-chicken':'Chicken','korean-fried-chicken':'Chicken','secret-chicken-sandwich-sauce':'Chicken','classic-chicken-casserole':'Chicken',
    'creamy-soup-baked-chicken':'Chicken','slow-cooker-chicken-soup':'Soup','greek-chicken':'Chicken','perfect-roast-chicken':'Chicken','mediterranean-chicken-breast':'Chicken','sweet-and-sour-chicken':'Chicken','juicy-boneless-chicken-breast':'Chicken','chicken-sausage-and-peppers':'Chicken','oven-baked-chicken-thighs':'Chicken','easy-chicken-parmesan':'Chicken','million-dollar-chicken-casserole':'Chicken','parmesan-crusted-chicken':'Chicken','sheet-pan-chicken-and-potatoes':'Chicken','crockpot-honey-garlic-chicken':'Chicken','healthy-grilled-chicken-breast':'Chicken','honey-chicken':'Chicken','nashville-hot-chicken':'Chicken','pulled-chicken-sandwiches':'Chicken','stuffed-chicken-breast':'Chicken','classic-chicken-noodle-soup':'Soup',
    'savory-chicken-livers-with-onions':'Chicken','chicken-and-spinach-skillet':'Chicken','chicken-vegetable-soup':'Soup','chicken-wild-rice-soup':'Soup','chipotle-honey-chicken':'Chicken','crockpot-chicken-and-rice':'Chicken','easy-crockpot-chicken':'Chicken','marry-me-chicken-pasta':'Pasta','italian-style-chicken-gnocchi-soup':'Soup','herb-roasted-chicken-thighs':'Chicken','rotisserie-style-chicken':'Chicken','simple-chicken-alfredo':'Pasta','10-best-slow-cooker-chicken-dinners':'Chicken','air-fryer-chicken-tenders':'Chicken','chicken-and-biscuits':'Chicken','chicken-and-broccoli-rice-casserole':'Chicken','golden-chicken-bone-broth':'Soup','chicken-and-dumpling-soup':'Soup','chicken-pad-thai':'Chicken',
    'chicken-pot-pie-with-biscuits':'Chicken','creamy-chicken-pot-pie-soup':'Soup','general-tsos-chicken':'Chicken','mediterranean-lemon-olive-chicken':'Chicken','mississippi-style-ranch-chicken':'Chicken','lemon-oregano-chicken-and-potatoes':'Chicken','garlic-herb-grilled-chicken-breast':'Chicken','ground-chicken-lettuce-cups':'Appetizer','rotisserie-chicken-salad':'Salad','sheet-pan-chicken-fajitas':'Chicken','thin-sliced-chicken-piccata':'Chicken','air-fryer-honey-garlic-drumsticks':'Chicken','air-fryer-lemon-pepper-chicken-legs':'Chicken','baked-chicken-tenderloins':'Chicken','bone-in-chicken-breast-with-garlic-butter':'Chicken','smoky-glazed-chicken-thighs':'Chicken','buffalo-chicken-wraps':'Chicken','slow-cooker-chicken-and-dressing':'Chicken','chicken-and-sweet-potato-skillet':'Chicken','braised-chicken-feet':'Chicken',
    'savory-chicken-gizzards':'Chicken','chicken-liver-pate':'Appetizer','trending-hot-honey-fried-chicken':'Chicken','classic-chicken-salad-sandwiches':'Salad','chicken-vindaloo':'Chicken','easy-chicken-noodle-casserole':'Pasta','buffalo-chicken-dip-with-blue-cheese':'Appetizer','french-onion-chicken':'Chicken','garlic-butter-chicken':'Chicken','ground-chicken-meatballs':'Chicken','poppy-seed-chicken-casserole':'Chicken','slow-cooker-creamy-ranch-chicken':'Chicken','mexican-shredded-chicken':'Chicken','sous-vide-chicken-breast':'Chicken','air-fryer-crispy-chicken-drumsticks':'Chicken','baked-parmesan-chicken-tenders':'Chicken','bang-bang-chicken':'Chicken','garlic-herb-cheese-chicken':'Chicken','easy-slow-cooker-buffalo-chicken-dip':'Appetizer',
    /*christmas100*/ 'cranberry-brie-bites':'Appetizer',
    'christmas-cheese-ball':'Appetizer',
    'pigs-in-blankets':'Appetizer',
    'cranberry-cocktail-meatballs':'Appetizer',
    'cranberry-cream-cheese-pinwheels':'Appetizer',
    'spinach-puff-pastry-pinwheels':'Appetizer',
    'baked-cranberry-brie':'Appetizer',
    'pomegranate-guacamole':'Appetizer',
    'christmas-hummus-wreath':'Appetizer',
    'mini-beef-wellingtons':'Appetizer',
    'crab-stuffed-mushrooms':'Appetizer',
    'hot-crab-dip':'Appetizer',
    'christmas-snack-mix':'Appetizer',
    'candied-pecans':'Appetizer',
    'rosemary-roasted-mixed-nuts':'Appetizer',
    'white-chocolate-christmas-popcorn':'Appetizer',
    'parmesan-cheese-straws':'Appetizer',
    'christmas-sausage-rolls':'Appetizer',
    'bacon-cheddar-pinwheels':'Appetizer',
    'cranberry-walnut-cheese-dip':'Appetizer',
    'classic-roast-turkey':'Dinner',
    'herb-butter-turkey-crown':'Dinner',
    'christmas-prime-rib-roast':'Beef',
    'roast-goose-with-apples':'Dinner',
    'crispy-roast-duck':'Dinner',
    'pineapple-glazed-baked-ham':'Pork',
    'slow-cooker-christmas-ham':'Pork',
    'christmas-beef-tenderloin':'Beef',
    'crown-roast-of-pork':'Pork',
    'apple-stuffed-pork-loin':'Pork',
    'salmon-en-croute':'Seafood',
    'christmas-eve-cioppino':'Seafood',
    'turkey-pot-pie':'Dinner',
    'leftover-turkey-curry':'Dinner',
    'ham-and-potato-bake':'Pork',
    'canadian-tourtiere':'Dinner',
    'christmas-tamales':'Pork',
    'roast-turkey-breast':'Dinner',
    'honey-mustard-roast-ham':'Pork',
    'christmas-seafood-paella':'Seafood',
    'crispy-roast-potatoes':'Dinner',
    'garlic-mashed-potatoes':'Dinner',
    'scalloped-potatoes':'Dinner',
    'potato-gratin-dauphinoise':'Dinner',
    'sweet-potato-casserole':'Dinner',
    'green-beans-almondine':'Vegetarian',
    'brussels-sprouts-with-bacon':'Dinner',
    'honey-glazed-carrots':'Vegetarian',
    'homemade-cranberry-sauce':'Appetizer',
    'orange-cranberry-relish':'Appetizer',
    'classic-bread-stuffing':'Dinner',
    'cornbread-dressing':'Dinner',
    'sausage-and-sage-stuffing':'Dinner',
    'wild-rice-pilaf':'Vegetarian',
    'creamed-spinach':'Vegetarian',
    'cauliflower-cheese-bake':'Vegetarian',
    'roasted-root-vegetables':'Vegetarian',
    'braised-red-cabbage':'Vegetarian',
    'christmas-cranberry-salad':'Salad',
    'waldorf-salad':'Salad',
    'peppermint-bark':'Dessert',
    'gingerbread-men-cookies':'Dessert',
    'linzer-cookies':'Dessert',
    'jam-thumbprint-cookies':'Dessert',
    'snowball-cookies':'Dessert',
    'snickerdoodle-cookies':'Dessert',
    'molasses-crinkle-cookies':'Dessert',
    'christmas-shortbread-cookies':'Dessert',
    'cranberry-orange-cookies':'Dessert',
    'white-chocolate-cranberry-cookies':'Dessert',
    'chocolate-peppermint-cookies':'Dessert',
    'candy-cane-cookies':'Dessert',
    'stained-glass-cookies':'Dessert',
    'pfeffernusse-cookies':'Dessert',
    'lebkuchen':'Dessert',
    'italian-ricotta-cookies':'Dessert',
    'pizzelle-cookies':'Dessert',
    'cranberry-pistachio-biscotti':'Dessert',
    'fruitcake-cookies':'Dessert',
    'gingerbread-crinkle-cookies':'Dessert',
    'christmas-trifle':'Dessert',
    'chocolate-yule-log':'Dessert',
    'traditional-christmas-fruitcake':'Dessert',
    'german-christmas-stollen':'Dessert',
    'italian-panettone':'Dessert',
    'eggnog-cheesecake':'Dessert',
    'peppermint-cheesecake':'Dessert',
    'gingerbread-cheesecake':'Dessert',
    'cinnamon-roll-casserole':'Breakfast',
    'gingerbread-pancakes':'Breakfast',
    'eggnog-french-toast-bake':'Breakfast',
    'cranberry-orange-muffins':'Breakfast',
    'christmas-cranberry-punch':'Appetizer',
    'mulled-wine':'Appetizer',
    'mulled-apple-cider':'Appetizer',
    'peppermint-hot-chocolate':'Appetizer',
    'christmas-sangria':'Appetizer',
    'cranberry-christmas-mocktail':'Appetizer',
    'christmas-morning-strata':'Breakfast',
    'panettone-bread-pudding':'Dessert',
    'peanut-butter-buckeyes':'Dessert',
    'christmas-crack-saltine-toffee':'Dessert',
    'raspberry-almond-thumbprint-cookies':'Dessert',
    'hot-cocoa-cookies':'Dessert',
    'whipped-feta-hot-honey-crostini':'Appetizer',
    'grinch-cookies':'Dessert',
    'eggnog-cookies':'Dessert',
    'christmas-tree-pull-apart-bread':'Appetizer',
    'charcuterie-gingerbread-house':'Appetizer',
    'coquito':'Dessert'
  };
  const seasonalRecipeCategories = {"cranberry-brie-bites":["Christmas"],"christmas-cheese-ball":["Christmas"],"pigs-in-blankets":["Christmas"],"cranberry-cocktail-meatballs":["Christmas"],"cranberry-cream-cheese-pinwheels":["Christmas"],"spinach-puff-pastry-pinwheels":["Christmas"],"baked-cranberry-brie":["Christmas"],"pomegranate-guacamole":["Christmas"],"christmas-hummus-wreath":["Christmas"],"mini-beef-wellingtons":["Christmas"],"crab-stuffed-mushrooms":["Christmas"],"hot-crab-dip":["Christmas"],"christmas-snack-mix":["Christmas"],"candied-pecans":["Christmas"],"rosemary-roasted-mixed-nuts":["Christmas"],"white-chocolate-christmas-popcorn":["Christmas"],"parmesan-cheese-straws":["Christmas"],"christmas-sausage-rolls":["Christmas"],"bacon-cheddar-pinwheels":["Christmas"],"cranberry-walnut-cheese-dip":["Christmas"],"classic-roast-turkey":["Christmas"],"herb-butter-turkey-crown":["Christmas"],"christmas-prime-rib-roast":["Christmas"],"roast-goose-with-apples":["Christmas"],"crispy-roast-duck":["Christmas"],"pineapple-glazed-baked-ham":["Christmas"],"slow-cooker-christmas-ham":["Christmas"],"christmas-beef-tenderloin":["Christmas"],"crown-roast-of-pork":["Christmas"],"apple-stuffed-pork-loin":["Christmas"],"salmon-en-croute":["Christmas"],"christmas-eve-cioppino":["Christmas"],"turkey-pot-pie":["Christmas"],"leftover-turkey-curry":["Christmas"],"ham-and-potato-bake":["Christmas"],"canadian-tourtiere":["Christmas"],"christmas-tamales":["Christmas"],"roast-turkey-breast":["Christmas"],"honey-mustard-roast-ham":["Christmas"],"christmas-seafood-paella":["Christmas"],"crispy-roast-potatoes":["Christmas"],"garlic-mashed-potatoes":["Christmas"],"scalloped-potatoes":["Christmas"],"potato-gratin-dauphinoise":["Christmas"],"sweet-potato-casserole":["Christmas"],"green-beans-almondine":["Christmas"],"brussels-sprouts-with-bacon":["Christmas"],"honey-glazed-carrots":["Christmas"],"homemade-cranberry-sauce":["Christmas"],"orange-cranberry-relish":["Christmas"],"classic-bread-stuffing":["Christmas"],"cornbread-dressing":["Christmas"],"sausage-and-sage-stuffing":["Christmas"],"wild-rice-pilaf":["Christmas"],"creamed-spinach":["Christmas"],"cauliflower-cheese-bake":["Christmas"],"roasted-root-vegetables":["Christmas"],"braised-red-cabbage":["Christmas"],"christmas-cranberry-salad":["Christmas"],"waldorf-salad":["Christmas"],"peppermint-bark":["Christmas"],"gingerbread-men-cookies":["Christmas"],"linzer-cookies":["Christmas"],"jam-thumbprint-cookies":["Christmas"],"snowball-cookies":["Christmas"],"snickerdoodle-cookies":["Christmas"],"molasses-crinkle-cookies":["Christmas"],"christmas-shortbread-cookies":["Christmas"],"cranberry-orange-cookies":["Christmas"],"white-chocolate-cranberry-cookies":["Christmas"],"chocolate-peppermint-cookies":["Christmas"],"candy-cane-cookies":["Christmas"],"stained-glass-cookies":["Christmas"],"pfeffernusse-cookies":["Christmas"],"lebkuchen":["Christmas"],"italian-ricotta-cookies":["Christmas"],"pizzelle-cookies":["Christmas"],"cranberry-pistachio-biscotti":["Christmas"],"fruitcake-cookies":["Christmas"],"gingerbread-crinkle-cookies":["Christmas"],"christmas-trifle":["Christmas"],"chocolate-yule-log":["Christmas"],"traditional-christmas-fruitcake":["Christmas"],"german-christmas-stollen":["Christmas"],"italian-panettone":["Christmas"],"eggnog-cheesecake":["Christmas"],"peppermint-cheesecake":["Christmas"],"gingerbread-cheesecake":["Christmas"],"cinnamon-roll-casserole":["Christmas"],"gingerbread-pancakes":["Christmas"],"eggnog-french-toast-bake":["Christmas"],"cranberry-orange-muffins":["Christmas"],"christmas-cranberry-punch":["Christmas"],"mulled-wine":["Christmas"],"mulled-apple-cider":["Christmas"],"peppermint-hot-chocolate":["Christmas"],"christmas-sangria":["Christmas"],"cranberry-christmas-mocktail":["Christmas"],"christmas-morning-strata":["Christmas"],"panettone-bread-pudding":["Christmas"],"air-fryer-chicken-wings":["New Year"],"air-fryer-mozzarella-sticks":["New Year"],"apple-crumble":["Christmas"],"apple-pie":["Christmas"],"awesome-slow-cooker-pot-roast":["Christmas"],"baby-back-ribs":["New Year"],"baked-mac-and-cheese":["Christmas"],"bbq-ribs":["New Year"],"beef-nachos":["New Year"],"beef-roast-dinner":["Christmas"],"beef-wellington":["Christmas","New Year"],"bread-and-butter-pudding":["Christmas"],"breakfast-casserole":["Christmas","New Year"],"brownies":["New Year"],"buffalo-chicken-dip":["New Year"],"carrot-cake":["Christmas"],"cheesecake":["Christmas","New Year"],"chicken-and-leek-pie":["Christmas"],"chicken-fajitas":["New Year"],"chicken-marsala":["New Year"],"chicken-parmesan":["New Year"],"chocolate-cake":["Christmas","New Year"],"chocolate-fudge":["Christmas","New Year"],"christmas-pudding":["Christmas"],"cinnamon-rolls":["Christmas"],"classic-chicken-pot-pie":["Christmas"],"classic-chocolate-chip-cookies":["Christmas"],"coronation-chicken":["New Year"],"cottage-pie":["Christmas"],"easy-sugar-cookies":["Christmas"],"eggs-benedict":["New Year"],"eton-mess":["New Year"],"french-toast":["New Year"],"garlic-butter-steak":["New Year"],"ham-and-cheese-casserole":["New Year"],"hash-browns":["New Year"],"home-fries":["New Year"],"honey-glazed-chicken-breast":["New Year"],"maple-glazed-ham":["Christmas","New Year"],"marry-me-chicken":["New Year"],"mince-pies":["Christmas"],"new-york-cheesecake":["New Year"],"pecan-pie":["Christmas","New Year"],"pork-loin-roast":["Christmas"],"pork-tenderloin":["Christmas"],"pumpkin-pie":["Christmas"],"red-velvet-cake":["Christmas","New Year"],"sausage-and-peppers":["New Year"],"sausage-breakfast-casserole":["Christmas","New Year"],"sausage-casserole":["Christmas"],"scotch-eggs":["New Year"],"shepherds-pie":["Christmas"],"steak-and-kidney-pie":["Christmas"],"steak-bites":["New Year"],"sticky-toffee-pudding":["Christmas","New Year"],"sunday-roast-chicken":["Christmas"],"treacle-tart":["Christmas"],"victoria-sponge":["New Year"],"yorkshire-pudding":["Christmas"],"peanut-butter-blossom-cookies":["Christmas"],"chocolate-peanut-butter-balls":["Christmas"],"christmas-spritz-cookies":["Christmas"],"homemade-eggnog":["Christmas"],"soft-gingerbread-cookies":["Christmas"],"christmas-sugar-cookies-royal-icing":["Christmas"],"glazed-christmas-ham":["Christmas"],"make-ahead-green-bean-casserole":["Christmas"],"spinach-artichoke-dip":["New Year"],"baked-brie-with-honey":["New Year"],"cocktail-meatballs":["New Year"],"jalapeno-poppers":["New Year"],"tomato-bruschetta":["New Year"],"mini-quiches":["New Year"],"bacon-wrapped-dates":["New Year"],"chocolate-fondue":["New Year"],"sparkling-party-punch":["New Year"],"tiramisu":["New Year"],"peanut-butter-buckeyes":["Christmas"],"christmas-crack-saltine-toffee":["Christmas"],"raspberry-almond-thumbprint-cookies":["Christmas"],"hot-cocoa-cookies":["Christmas"],"whipped-feta-hot-honey-crostini":["Christmas"],"grinch-cookies":["Christmas"],"eggnog-cookies":["Christmas"],"christmas-tree-pull-apart-bread":["Christmas"],"charcuterie-gingerbread-house":["Christmas"],"coquito":["Christmas"]};
  const categoryOverrides = { 'Greek Yogurt Berry Parfait': 'Dessert' };
  const batchImageOverrides = {
    'easy-lasagna': 'https://images.unsplash.com/photo-1709429790175-b02bb1b19207?auto=format&fit=crop&w=1200&q=82', 'spaghetti-and-meatballs': 'https://images.unsplash.com/photo-1714383611462-f730359f9145?auto=format&fit=crop&w=1200&q=82', 'awesome-slow-cooker-pot-roast': 'https://images.unsplash.com/photo-1603185730021-ddc0c8097059?auto=format&fit=crop&w=1200&q=82', 'classic-chicken-pot-pie': 'https://images.unsplash.com/photo-1650917331384-1fd06afa3230?auto=format&fit=crop&w=1200&q=82', 'beef-enchiladas': 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Gfp-enchiladas.jpg', 'sloppy-joes': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Sloppy_joe_sandwiches.jpg/1280px-Sloppy_joe_sandwiches.jpg', 'salisbury-steak': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Salisbury_steak.jpg/1280px-Salisbury_steak.jpg', 'salisbury-steak-meatballs': 'https://images.unsplash.com/photo-1632071773782-f68ef6109422?auto=format&fit=crop&fm=webp&w=1200&q=78', 'beef-and-broccoli': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Beef_and_broccoli_stir_fry.jpg/1280px-Beef_and_broccoli_stir_fry.jpg', 'korean-beef-bowls': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Korean_Beef_Bulgogi_Rice_Bowl_%2834817154336%29.jpg/1280px-Korean_Beef_Bulgogi_Rice_Bowl_%2834817154336%29.jpg', 'ground-beef-casserole': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Sauteed_beef_and_mushroom_casserole.jpg/1280px-Sauteed_beef_and_mushroom_casserole.jpg', 'beef-nachos': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Beef_Nachos_02.jpg/1280px-Beef_Nachos_02.jpg', 'beef-quesadillas': 'assets/images/recipes/beef-quesadillas-generated-v2.webp', 'steak-bites': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Beef_steak_slices_on_a_platter_with_sauce.JPG/1280px-Beef_steak_slices_on_a_platter_with_sauce.JPG', 'garlic-butter-steak': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Beef_steak_with_garlic_butter.jpg/1280px-Beef_steak_with_garlic_butter.jpg', 'breakfast-casserole': 'assets/images/recipes/breakfast-casserole.webp', 'sausage-breakfast-casserole': 'assets/images/recipes/sausage-breakfast-casserole.webp', 'breakfast-tacos': 'assets/images/recipes/breakfast-tacos-generated-v2.webp'
  };
  const applyCategoryOverride = recipe => { const category = categoryOverrides[recipe.title]; return category ? { ...recipe, category } : recipe; };
  const applySeasonalCategories = recipe => { const seasonal = seasonalRecipeCategories[recipe.id] || []; if (!seasonal.length) return recipe; return { ...recipe, tags: [...new Set([...(Array.isArray(recipe.tags) ? recipe.tags : []), ...seasonal])] }; };
  const normalizeTitle = value => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  const normalizeImage = value => String(value || '').trim().split(/[?#]/)[0].toLowerCase();
  const enforcePublishedUniqueness = recipes => {
    const ids = new Set(), titles = new Set(), images = new Set();
    return recipes.map(recipe => {
      if (recipe.status !== 'published') return recipe;
      const id = String(recipe.id || '').trim().toLowerCase(), title = normalizeTitle(recipe.title), image = normalizeImage(recipe.image);
      const duplicate = (id && ids.has(id)) || (title && titles.has(title)) || (image && images.has(image));
      if (duplicate) { console.error('[BiteSparks] Duplicate published recipe blocked:', recipe.id || recipe.title); return { ...recipe, status: 'draft' }; }
      if (id) ids.add(id); if (title) titles.add(title); if (image) images.add(image); return recipe;
    });
  };
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input?.url || ''; let resolvedUrl = url;
    try { resolvedUrl = new URL(url, window.location.href).href; } catch {}
    const key = Object.keys(batches).find(k => resolvedUrl.includes(k)); if (!key) return nativeFetch(input, init);
    if (!cache.has(key)) {
      cache.set(key, Promise.all([nativeFetch(input, init).then(r => r.json()), ...batches[key].map(path => nativeFetch(path).then(r => r.ok ? r.json() : (key.includes('videos') ? {} : [])).catch(() => key.includes('videos') ? {} : []))]).then(([base, ...extras]) => {
        if (key.includes('videos')) return Object.assign({}, base, ...extras);
        const correctedBase = base.map(applyCategoryOverride).map(applySeasonalCategories);
        const publishedExtra = extras.flat().map(recipe => { const category = publishedBatchCategories[recipe.id]; if (!category) return applySeasonalCategories(applyCategoryOverride(recipe)); const image = batchImageOverrides[recipe.id] || recipe.image; return applySeasonalCategories({ ...recipe, status: 'published', category, image }); });
        return enforcePublishedUniqueness([...correctedBase, ...publishedExtra]);
      }));
    }
    const data = await cache.get(key); return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
})();
