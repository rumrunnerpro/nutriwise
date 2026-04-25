/* ============================================================
   NutriWise — db.js
   Seed: 30 foods, 5 stores, 3 recipes, price data, demo log
   Runs once on first load (checks nwt_seeded_v2 key)
   ============================================================ */

'use strict';

(function seedDatabase() {
  if (localStorage.getItem(NW.KEYS.seeded)) return;

  /* ---------------------------------------------------------------- */
  /*  Helper: build a food object                                      */
  /* ---------------------------------------------------------------- */
  function food(id, name, category, servingSize, servingUnit, n) {
    // Fill missing nutrients with 0
    const base = {
      calories:0, protein:0, carbs:0, fat:0, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:0, fiber:0, sugar:0,
      vitaminA:0, vitaminC:0, vitaminD:0, vitaminE:0, vitaminK:0,
      thiamin:0, riboflavin:0, niacin:0, b6:0, folate:0, b12:0,
      calcium:0, iron:0, magnesium:0, zinc:0, potassium:0, phosphorus:0,
      selenium:0, copper:0, manganese:0, chromium:0, molybdenum:0, iodine:0,
    };
    return { id, name, category, servingSize, servingUnit, nutrients: { ...base, ...n } };
  }

  /* ---------------------------------------------------------------- */
  /*  30 Foods (USDA-approximate values per serving)                  */
  /* ---------------------------------------------------------------- */
  const foods = [

    /* ===== PROTEINS ===== */
    food('f_chicken', 'Chicken Breast', 'protein', 100, 'g', {
      calories:165, protein:31, carbs:0, fat:3.6, saturatedFat:1, transFat:0,
      cholesterol:85, sodium:74, fiber:0, sugar:0,
      vitaminA:9, vitaminC:0, vitaminD:0.1, vitaminE:0.3, vitaminK:0.3,
      thiamin:0.07, riboflavin:0.12, niacin:13.7, b6:1.0, folate:4, b12:0.3,
      calcium:11, iron:1.0, magnesium:29, zinc:1.0, potassium:256, phosphorus:220,
      selenium:27, copper:0.05, manganese:0.02, chromium:0, molybdenum:5, iodine:7,
    }),

    food('f_salmon', 'Salmon (Atlantic)', 'protein', 100, 'g', {
      calories:208, protein:20, carbs:0, fat:13, saturatedFat:3, transFat:0,
      cholesterol:63, sodium:59, fiber:0, sugar:0,
      vitaminA:12, vitaminC:3, vitaminD:11, vitaminE:2.5, vitaminK:0.4,
      thiamin:0.23, riboflavin:0.38, niacin:7.9, b6:0.81, folate:26, b12:3.2,
      calcium:12, iron:0.34, magnesium:27, zinc:0.64, potassium:363, phosphorus:240,
      selenium:36, copper:0.25, manganese:0.02, chromium:0, molybdenum:0, iodine:14,
    }),

    food('f_eggs', 'Eggs (large)', 'protein', 50, 'g (1 egg)', {
      calories:72, protein:6.3, carbs:0.4, fat:5, saturatedFat:1.6, transFat:0,
      cholesterol:186, sodium:71, fiber:0, sugar:0.4,
      vitaminA:75, vitaminC:0, vitaminD:1.1, vitaminE:0.5, vitaminK:0.3,
      thiamin:0.02, riboflavin:0.23, niacin:0.04, b6:0.09, folate:24, b12:0.45,
      calcium:25, iron:0.88, magnesium:6, zinc:0.65, potassium:69, phosphorus:95,
      selenium:15.4, copper:0.01, manganese:0.01, chromium:0, molybdenum:9, iodine:24,
    }),

    food('f_greek_yogurt', 'Greek Yogurt (plain, 2%)', 'dairy', 170, 'g (6 oz)', {
      calories:100, protein:17, carbs:6, fat:2.5, saturatedFat:1.5, transFat:0,
      cholesterol:10, sodium:65, fiber:0, sugar:5,
      vitaminA:15, vitaminC:0, vitaminD:0, vitaminE:0.1, vitaminK:0.3,
      thiamin:0.06, riboflavin:0.24, niacin:0.2, b6:0.1, folate:13, b12:1.1,
      calcium:200, iron:0.1, magnesium:19, zinc:1.1, potassium:240, phosphorus:215,
      selenium:11, copper:0.01, manganese:0.01, chromium:0, molybdenum:0, iodine:76,
    }),

    food('f_lentils', 'Lentils (cooked)', 'protein', 100, 'g', {
      calories:116, protein:9, carbs:20, fat:0.4, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:2, fiber:7.9, sugar:1.8,
      vitaminA:1, vitaminC:1.5, vitaminD:0, vitaminE:0.1, vitaminK:1.7,
      thiamin:0.17, riboflavin:0.07, niacin:1.06, b6:0.18, folate:181, b12:0,
      calcium:19, iron:3.3, magnesium:36, zinc:1.3, potassium:369, phosphorus:180,
      selenium:2.8, copper:0.25, manganese:0.49, chromium:0, molybdenum:57, iodine:0,
    }),

    food('f_tofu', 'Tofu (firm)', 'protein', 100, 'g', {
      calories:76, protein:8.1, carbs:1.9, fat:4.8, saturatedFat:0.7, transFat:0,
      cholesterol:0, sodium:7, fiber:0.3, sugar:0.6,
      vitaminA:5, vitaminC:0.1, vitaminD:0, vitaminE:0.01, vitaminK:2.0,
      thiamin:0.08, riboflavin:0.05, niacin:0.2, b6:0.06, folate:19, b12:0,
      calcium:350, iron:2.7, magnesium:30, zinc:0.8, potassium:121, phosphorus:97,
      selenium:12, copper:0.19, manganese:0.6, chromium:0, molybdenum:0, iodine:0,
    }),

    /* ===== GRAINS ===== */
    food('f_oats', 'Oats (rolled, dry)', 'grain', 40, 'g (½ cup)', {
      calories:152, protein:5.4, carbs:27, fat:2.8, saturatedFat:0.5, transFat:0,
      cholesterol:0, sodium:1, fiber:4, sugar:0.5,
      vitaminA:0, vitaminC:0, vitaminD:0, vitaminE:0.4, vitaminK:0.5,
      thiamin:0.22, riboflavin:0.05, niacin:0.8, b6:0.06, folate:14, b12:0,
      calcium:16, iron:1.7, magnesium:56, zinc:1.5, potassium:164, phosphorus:176,
      selenium:12, copper:0.17, manganese:1.9, chromium:0, molybdenum:10, iodine:0,
    }),

    food('f_brown_rice', 'Brown Rice (cooked)', 'grain', 100, 'g', {
      calories:112, protein:2.3, carbs:24, fat:0.9, saturatedFat:0.2, transFat:0,
      cholesterol:0, sodium:1, fiber:1.8, sugar:0,
      vitaminA:0, vitaminC:0, vitaminD:0, vitaminE:0.04, vitaminK:1.2,
      thiamin:0.10, riboflavin:0.01, niacin:1.5, b6:0.15, folate:9, b12:0,
      calcium:10, iron:0.53, magnesium:44, zinc:0.6, potassium:79, phosphorus:83,
      selenium:9.8, copper:0.1, manganese:1.8, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_quinoa', 'Quinoa (cooked)', 'grain', 100, 'g', {
      calories:120, protein:4.4, carbs:22, fat:1.9, saturatedFat:0.2, transFat:0,
      cholesterol:0, sodium:7, fiber:2.8, sugar:0.9,
      vitaminA:1, vitaminC:0, vitaminD:0, vitaminE:0.6, vitaminK:0,
      thiamin:0.1, riboflavin:0.11, niacin:0.4, b6:0.12, folate:42, b12:0,
      calcium:17, iron:1.5, magnesium:64, zinc:1.1, potassium:172, phosphorus:152,
      selenium:2.8, copper:0.19, manganese:0.6, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_ww_bread', 'Whole Wheat Bread', 'grain', 30, 'g (1 slice)', {
      calories:80, protein:3.9, carbs:15, fat:1.1, saturatedFat:0.2, transFat:0,
      cholesterol:0, sodium:130, fiber:2.0, sugar:1.7,
      vitaminA:0, vitaminC:0, vitaminD:0, vitaminE:0.15, vitaminK:1.3,
      thiamin:0.12, riboflavin:0.1, niacin:1.4, b6:0.07, folate:22, b12:0,
      calcium:30, iron:1.2, magnesium:24, zinc:0.6, potassium:90, phosphorus:80,
      selenium:10, copper:0.09, manganese:0.7, chromium:0, molybdenum:0, iodine:0,
    }),

    /* ===== VEGETABLES ===== */
    food('f_spinach', 'Spinach (raw)', 'vegetable', 100, 'g', {
      calories:23, protein:2.9, carbs:3.6, fat:0.4, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:79, fiber:2.2, sugar:0.4,
      vitaminA:469, vitaminC:28, vitaminD:0, vitaminE:2.0, vitaminK:483,
      thiamin:0.08, riboflavin:0.19, niacin:0.72, b6:0.19, folate:194, b12:0,
      calcium:99, iron:2.7, magnesium:79, zinc:0.53, potassium:558, phosphorus:49,
      selenium:1.0, copper:0.13, manganese:0.9, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_broccoli', 'Broccoli (raw)', 'vegetable', 100, 'g', {
      calories:34, protein:2.8, carbs:7, fat:0.4, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:33, fiber:2.6, sugar:1.7,
      vitaminA:77, vitaminC:89, vitaminD:0, vitaminE:0.78, vitaminK:102,
      thiamin:0.07, riboflavin:0.12, niacin:0.64, b6:0.18, folate:63, b12:0,
      calcium:47, iron:0.73, magnesium:21, zinc:0.41, potassium:316, phosphorus:66,
      selenium:2.5, copper:0.05, manganese:0.21, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_sweet_potato', 'Sweet Potato (baked)', 'vegetable', 100, 'g', {
      calories:90, protein:2.0, carbs:21, fat:0.1, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:36, fiber:3.3, sugar:4.2,
      vitaminA:961, vitaminC:19, vitaminD:0, vitaminE:0.26, vitaminK:1.8,
      thiamin:0.1, riboflavin:0.09, niacin:1.5, b6:0.28, folate:6, b12:0,
      calcium:32, iron:0.69, magnesium:27, zinc:0.32, potassium:475, phosphorus:54,
      selenium:0.2, copper:0.16, manganese:0.5, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_kale', 'Kale (raw)', 'vegetable', 100, 'g', {
      calories:49, protein:4.3, carbs:9, fat:0.9, saturatedFat:0.1, transFat:0,
      cholesterol:0, sodium:38, fiber:3.6, sugar:2.3,
      vitaminA:500, vitaminC:120, vitaminD:0, vitaminE:1.54, vitaminK:817,
      thiamin:0.11, riboflavin:0.13, niacin:1.0, b6:0.27, folate:141, b12:0,
      calcium:150, iron:1.5, magnesium:47, zinc:0.6, potassium:491, phosphorus:92,
      selenium:0.9, copper:0.29, manganese:0.8, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_carrots', 'Carrots (raw)', 'vegetable', 100, 'g', {
      calories:41, protein:0.9, carbs:10, fat:0.2, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:69, fiber:2.8, sugar:4.7,
      vitaminA:835, vitaminC:5.9, vitaminD:0, vitaminE:0.66, vitaminK:13,
      thiamin:0.07, riboflavin:0.06, niacin:0.98, b6:0.14, folate:19, b12:0,
      calcium:33, iron:0.3, magnesium:12, zinc:0.24, potassium:320, phosphorus:35,
      selenium:0.1, copper:0.05, manganese:0.14, chromium:0, molybdenum:0, iodine:0,
    }),

    /* ===== FRUITS ===== */
    food('f_banana', 'Banana (medium)', 'fruit', 118, 'g (1 medium)', {
      calories:105, protein:1.3, carbs:27, fat:0.4, saturatedFat:0.1, transFat:0,
      cholesterol:0, sodium:1, fiber:3.1, sugar:14,
      vitaminA:3.8, vitaminC:10, vitaminD:0, vitaminE:0.1, vitaminK:0.6,
      thiamin:0.03, riboflavin:0.07, niacin:0.79, b6:0.43, folate:24, b12:0,
      calcium:5, iron:0.31, magnesium:32, zinc:0.18, potassium:422, phosphorus:26,
      selenium:1.2, copper:0.09, manganese:0.32, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_blueberries', 'Blueberries', 'fruit', 100, 'g', {
      calories:57, protein:0.7, carbs:14, fat:0.3, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:1, fiber:2.4, sugar:10,
      vitaminA:3.5, vitaminC:9.7, vitaminD:0, vitaminE:0.57, vitaminK:19,
      thiamin:0.04, riboflavin:0.04, niacin:0.42, b6:0.05, folate:6, b12:0,
      calcium:6, iron:0.28, magnesium:6, zinc:0.16, potassium:77, phosphorus:12,
      selenium:0.1, copper:0.06, manganese:0.34, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_apple', 'Apple (medium)', 'fruit', 182, 'g (1 medium)', {
      calories:95, protein:0.5, carbs:25, fat:0.3, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:2, fiber:4.4, sugar:19,
      vitaminA:5.5, vitaminC:8.4, vitaminD:0, vitaminE:0.33, vitaminK:4.0,
      thiamin:0.03, riboflavin:0.05, niacin:0.17, b6:0.07, folate:5, b12:0,
      calcium:11, iron:0.22, magnesium:9, zinc:0.07, potassium:195, phosphorus:20,
      selenium:0, copper:0.04, manganese:0.05, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_avocado', 'Avocado', 'fruit', 100, 'g', {
      calories:160, protein:2.0, carbs:9, fat:15, saturatedFat:2.1, transFat:0,
      cholesterol:0, sodium:7, fiber:6.7, sugar:0.7,
      vitaminA:7.0, vitaminC:10, vitaminD:0, vitaminE:2.07, vitaminK:21,
      thiamin:0.07, riboflavin:0.13, niacin:1.74, b6:0.26, folate:81, b12:0,
      calcium:12, iron:0.55, magnesium:29, zinc:0.64, potassium:485, phosphorus:52,
      selenium:0.4, copper:0.19, manganese:0.14, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_orange', 'Orange (medium)', 'fruit', 131, 'g (1 medium)', {
      calories:62, protein:1.2, carbs:15, fat:0.2, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:0, fiber:3.1, sugar:12,
      vitaminA:14, vitaminC:70, vitaminD:0, vitaminE:0.24, vitaminK:0,
      thiamin:0.11, riboflavin:0.05, niacin:0.37, b6:0.08, folate:40, b12:0,
      calcium:52, iron:0.13, magnesium:13, zinc:0.09, potassium:237, phosphorus:18,
      selenium:0.7, copper:0.06, manganese:0.03, chromium:0, molybdenum:0, iodine:0,
    }),

    /* ===== DAIRY ===== */
    food('f_milk', 'Milk (1%, 1 cup)', 'dairy', 240, 'ml', {
      calories:102, protein:8.2, carbs:12, fat:2.4, saturatedFat:1.5, transFat:0,
      cholesterol:12, sodium:107, fiber:0, sugar:13,
      vitaminA:142, vitaminC:0.2, vitaminD:2.9, vitaminE:0.07, vitaminK:0.5,
      thiamin:0.1, riboflavin:0.42, niacin:0.22, b6:0.11, folate:12, b12:1.1,
      calcium:305, iron:0.07, magnesium:27, zinc:1.0, potassium:366, phosphorus:247,
      selenium:7.6, copper:0.01, manganese:0.01, chromium:0, molybdenum:0, iodine:56,
    }),

    food('f_cheddar', 'Cheddar Cheese', 'dairy', 28, 'g (1 oz)', {
      calories:114, protein:7.1, carbs:0.4, fat:9.4, saturatedFat:6.0, transFat:0.3,
      cholesterol:29, sodium:176, fiber:0, sugar:0.1,
      vitaminA:75, vitaminC:0, vitaminD:0.1, vitaminE:0.14, vitaminK:2.8,
      thiamin:0.01, riboflavin:0.11, niacin:0.02, b6:0.02, folate:5, b12:0.24,
      calcium:204, iron:0.19, magnesium:8, zinc:0.88, potassium:28, phosphorus:145,
      selenium:4.1, copper:0.01, manganese:0, chromium:0, molybdenum:0, iodine:14,
    }),

    food('f_cottage_cheese', 'Cottage Cheese (2%)', 'dairy', 100, 'g', {
      calories:84, protein:11, carbs:3.4, fat:2.3, saturatedFat:1.4, transFat:0,
      cholesterol:9, sodium:321, fiber:0, sugar:2.7,
      vitaminA:37, vitaminC:0, vitaminD:0, vitaminE:0.05, vitaminK:0,
      thiamin:0.02, riboflavin:0.16, niacin:0.1, b6:0.07, folate:12, b12:0.43,
      calcium:83, iron:0.07, magnesium:8, zinc:0.47, potassium:84, phosphorus:134,
      selenium:9.7, copper:0.03, manganese:0, chromium:0, molybdenum:0, iodine:26,
    }),

    /* ===== FATS ===== */
    food('f_olive_oil', 'Olive Oil (1 tbsp)', 'fat', 14, 'g', {
      calories:119, protein:0, carbs:0, fat:14, saturatedFat:1.9, transFat:0,
      cholesterol:0, sodium:0, fiber:0, sugar:0,
      vitaminA:0, vitaminC:0, vitaminD:0, vitaminE:1.9, vitaminK:8.1,
      thiamin:0, riboflavin:0, niacin:0, b6:0, folate:0, b12:0,
      calcium:0, iron:0.07, magnesium:0, zinc:0, potassium:0.1, phosphorus:0,
      selenium:0, copper:0, manganese:0, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_almonds', 'Almonds', 'fat', 28, 'g (1 oz, ~23 almonds)', {
      calories:164, protein:6.0, carbs:6.1, fat:14, saturatedFat:1.1, transFat:0,
      cholesterol:0, sodium:0, fiber:3.5, sugar:1.2,
      vitaminA:0, vitaminC:0, vitaminD:0, vitaminE:7.3, vitaminK:0,
      thiamin:0.06, riboflavin:0.32, niacin:1.0, b6:0.04, folate:14, b12:0,
      calcium:76, iron:1.05, magnesium:76, zinc:0.9, potassium:208, phosphorus:136,
      selenium:0.7, copper:0.29, manganese:0.64, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_walnuts', 'Walnuts', 'fat', 28, 'g (1 oz, ~14 halves)', {
      calories:185, protein:4.3, carbs:3.9, fat:18, saturatedFat:1.7, transFat:0,
      cholesterol:0, sodium:1, fiber:1.9, sugar:0.7,
      vitaminA:0.3, vitaminC:0.4, vitaminD:0, vitaminE:0.2, vitaminK:0.8,
      thiamin:0.1, riboflavin:0.04, niacin:0.3, b6:0.15, folate:28, b12:0,
      calcium:28, iron:0.82, magnesium:44, zinc:0.88, potassium:125, phosphorus:98,
      selenium:1.4, copper:0.45, manganese:0.96, chromium:0, molybdenum:0, iodine:0,
    }),

    /* ===== OTHER ===== */
    food('f_black_beans', 'Black Beans (cooked)', 'protein', 100, 'g', {
      calories:132, protein:8.9, carbs:24, fat:0.5, saturatedFat:0.1, transFat:0,
      cholesterol:0, sodium:1, fiber:8.7, sugar:0.3,
      vitaminA:1.5, vitaminC:0, vitaminD:0, vitaminE:0.87, vitaminK:5.9,
      thiamin:0.24, riboflavin:0.07, niacin:0.51, b6:0.07, folate:149, b12:0,
      calcium:23, iron:2.1, magnesium:70, zinc:1.1, potassium:355, phosphorus:140,
      selenium:1.2, copper:0.21, manganese:0.44, chromium:0, molybdenum:130, iodine:0,
    }),

    food('f_green_tea', 'Green Tea (brewed)', 'beverage', 240, 'ml (1 cup)', {
      calories:2, protein:0, carbs:0, fat:0, saturatedFat:0, transFat:0,
      cholesterol:0, sodium:2, fiber:0, sugar:0,
      vitaminA:0, vitaminC:0, vitaminD:0, vitaminE:0, vitaminK:0,
      thiamin:0, riboflavin:0.06, niacin:0, b6:0, folate:8, b12:0,
      calcium:2, iron:0.03, magnesium:3, zinc:0.01, potassium:20, phosphorus:0,
      selenium:0, copper:0.03, manganese:0.41, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_dark_choc', 'Dark Chocolate (70–85%)', 'snack', 28, 'g (1 oz)', {
      calories:170, protein:2.2, carbs:13, fat:12, saturatedFat:7.0, transFat:0,
      cholesterol:1, sodium:6, fiber:3.1, sugar:7,
      vitaminA:0.7, vitaminC:0.4, vitaminD:0, vitaminE:0.67, vitaminK:3.4,
      thiamin:0.03, riboflavin:0.04, niacin:0.27, b6:0.02, folate:3, b12:0,
      calcium:20, iron:3.4, magnesium:65, zinc:0.93, potassium:200, phosphorus:85,
      selenium:1.6, copper:0.5, manganese:0.56, chromium:0, molybdenum:0, iodine:0,
    }),

    food('f_whey', 'Whey Protein Powder', 'protein', 30, 'g (1 scoop)', {
      calories:120, protein:25, carbs:3, fat:1.5, saturatedFat:0.5, transFat:0,
      cholesterol:30, sodium:130, fiber:0, sugar:2,
      vitaminA:0, vitaminC:0, vitaminD:0, vitaminE:0, vitaminK:0,
      thiamin:0, riboflavin:0.14, niacin:0, b6:0, folate:0, b12:0.6,
      calcium:120, iron:0.36, magnesium:20, zinc:0.5, potassium:160, phosphorus:160,
      selenium:10, copper:0, manganese:0, chromium:0, molybdenum:0, iodine:0,
    }),
  ];

  /* ---------------------------------------------------------------- */
  /*  5 Stores                                                         */
  /* ---------------------------------------------------------------- */
  const stores = [
    { id: 's_wf',  name: 'Whole Foods',  address: '123 Organic Ave' },
    { id: 's_tj',  name: "Trader Joe's", address: '456 Savings Blvd' },
    { id: 's_cs',  name: 'Costco',       address: '789 Bulk Way' },
    { id: 's_wm',  name: 'Walmart',      address: '321 Value Dr' },
    { id: 's_kr',  name: 'Kroger',       address: '654 Fresh Ln' },
  ];

  /* ---------------------------------------------------------------- */
  /*  Price data (at least 2 per food × select foods)                 */
  /* ---------------------------------------------------------------- */
  function price(id, foodId, storeId, p, unit, pkg, date) {
    return { id, foodId, storeId, price: p, unit, packageSize: pkg, date };
  }
  const d0 = '2026-04-01';
  const d1 = '2026-04-15';
  const prices = [
    price('p01','f_chicken','s_wm', 4.99,'per_lb',1,d0), price('p02','f_chicken','s_kr', 5.49,'per_lb',1,d1),
    price('p03','f_chicken','s_cs', 3.79,'per_lb',3,d0), price('p04','f_salmon','s_wf', 12.99,'per_lb',1,d0),
    price('p05','f_salmon','s_tj', 11.49,'per_lb',1,d1), price('p06','f_eggs','s_wm', 3.49,'per_item',12,d0),
    price('p07','f_eggs','s_cs', 8.99,'per_item',60,d0), price('p08','f_greek_yogurt','s_tj', 1.49,'per_item',1,d0),
    price('p09','f_greek_yogurt','s_wm', 1.29,'per_item',1,d1), price('p10','f_lentils','s_wf', 2.99,'per_lb',1,d0),
    price('p11','f_lentils','s_wm', 1.89,'per_lb',1,d0), price('p12','f_oats','s_tj', 2.49,'per_item',1,d0),
    price('p13','f_oats','s_wm', 4.98,'per_item',2,d1), price('p14','f_brown_rice','s_cs', 7.99,'per_item',5,d0),
    price('p15','f_brown_rice','s_wm', 2.49,'per_item',2,d0), price('p16','f_quinoa','s_wf', 5.99,'per_item',1,d1),
    price('p17','f_quinoa','s_tj', 4.49,'per_item',1,d0), price('p18','f_spinach','s_wf', 3.99,'per_item',1,d0),
    price('p19','f_spinach','s_kr', 2.99,'per_item',1,d1), price('p20','f_broccoli','s_wm', 1.49,'per_item',1,d0),
    price('p21','f_broccoli','s_tj', 1.29,'per_item',1,d0), price('p22','f_sweet_potato','s_kr', 0.99,'per_lb',1,d0),
    price('p23','f_sweet_potato','s_wm', 0.89,'per_lb',1,d1), price('p24','f_banana','s_wm', 0.29,'per_item',1,d0),
    price('p25','f_banana','s_kr', 0.33,'per_item',1,d1), price('p26','f_blueberries','s_wf', 4.99,'per_item',1,d0),
    price('p27','f_blueberries','s_cs', 8.99,'per_item',3,d1), price('p28','f_avocado','s_tj', 0.99,'per_item',1,d0),
    price('p29','f_avocado','s_wm', 1.29,'per_item',1,d1), price('p30','f_milk','s_kr', 3.49,'per_item',1,d0),
    price('p31','f_milk','s_wm', 2.99,'per_item',1,d0), price('p32','f_almonds','s_cs', 12.99,'per_item',3,d0),
    price('p33','f_almonds','s_tj', 4.99,'per_item',1,d1), price('p34','f_walnuts','s_wf', 6.99,'per_item',1,d0),
    price('p35','f_walnuts','s_cs', 13.99,'per_item',3,d0), price('p36','f_black_beans','s_wm', 0.79,'per_item',1,d0),
    price('p37','f_black_beans','s_kr', 0.89,'per_item',1,d1), price('p38','f_dark_choc','s_tj', 2.99,'per_item',1,d0),
    price('p39','f_dark_choc','s_wf', 4.49,'per_item',1,d1), price('p40','f_whey','s_wf', 39.99,'per_item',1,d0),
    price('p41','f_whey','s_wm', 34.99,'per_item',1,d1), price('p42','f_olive_oil','s_tj', 5.99,'per_item',1,d0),
    price('p43','f_olive_oil','s_cs', 18.99,'per_item',3,d1), price('p44','f_cottage_cheese','s_kr', 3.49,'per_item',1,d0),
    price('p45','f_cottage_cheese','s_wm', 2.99,'per_item',1,d0), price('p46','f_cheddar','s_kr', 5.99,'per_item',1,d1),
    price('p47','f_cheddar','s_cs', 9.99,'per_item',2,d0), price('p48','f_tofu','s_tj', 1.79,'per_item',1,d0),
    price('p49','f_tofu','s_wf', 2.49,'per_item',1,d1), price('p50','f_kale','s_wf', 2.99,'per_item',1,d0),
    price('p51','f_kale','s_wm', 1.99,'per_item',1,d1), price('p52','f_carrots','s_wm', 1.29,'per_item',1,d0),
    price('p53','f_carrots','s_kr', 1.49,'per_item',1,d0), price('p54','f_apple','s_kr', 1.49,'per_item',1,d1),
    price('p55','f_apple','s_tj', 0.79,'per_item',1,d0), price('p56','f_orange','s_wm', 0.69,'per_item',1,d0),
    price('p57','f_orange','s_tj', 0.89,'per_item',1,d1), price('p58','f_ww_bread','s_wm', 2.49,'per_item',1,d0),
    price('p59','f_ww_bread','s_tj', 2.99,'per_item',1,d1), price('p60','f_green_tea','s_tj', 3.99,'per_item',20,d0),
    price('p61','f_green_tea','s_wm', 4.99,'per_item',100,d1),
  ];

  /* ---------------------------------------------------------------- */
  /*  3 Recipes                                                        */
  /* ---------------------------------------------------------------- */
  const recipes = [
    {
      id: 'r_overnight_oats',
      name: 'Overnight Oats',
      description: 'Creamy, protein-packed oats prepped the night before — no cooking required.',
      servings: 1,
      ingredients: [
        { foodId: 'f_oats',         quantity: 1   },  // 40g
        { foodId: 'f_greek_yogurt', quantity: 0.5 },  // 85g
        { foodId: 'f_milk',         quantity: 0.5 },  // 120ml
        { foodId: 'f_blueberries',  quantity: 0.75 }, // 75g
        { foodId: 'f_banana',       quantity: 0.5 },
      ],
    },
    {
      id: 'r_grilled_chicken_salad',
      name: 'Grilled Chicken Salad',
      description: 'High-protein salad with greens, grilled chicken, avocado, and olive oil dressing.',
      servings: 1,
      ingredients: [
        { foodId: 'f_chicken',  quantity: 1.5 },  // 150g
        { foodId: 'f_spinach',  quantity: 2   },  // 200g
        { foodId: 'f_avocado',  quantity: 0.5 },
        { foodId: 'f_carrots',  quantity: 0.5 },
        { foodId: 'f_olive_oil',quantity: 1   },
      ],
    },
    {
      id: 'r_lentil_soup',
      name: 'Lentil Soup',
      description: 'Hearty, fiber-rich lentil soup with kale and sweet potato. Great for meal prep.',
      servings: 4,
      ingredients: [
        { foodId: 'f_lentils',      quantity: 4 },  // 400g
        { foodId: 'f_sweet_potato', quantity: 2 },  // 200g
        { foodId: 'f_kale',         quantity: 2 },  // 200g
        { foodId: 'f_carrots',      quantity: 2 },
        { foodId: 'f_olive_oil',    quantity: 2 },
      ],
    },
  ];

  /* ---------------------------------------------------------------- */
  /*  Shopping list (example)                                         */
  /* ---------------------------------------------------------------- */
  const shoppingLists = [
    {
      id: 'sl_weekly',
      name: 'Weekly Groceries',
      storeId: 's_tj',
      createdAt: Date.now(),
      items: [
        { id: NW.genId(), foodId: 'f_chicken',     quantity: 2, checked: false, note: '' },
        { id: NW.genId(), foodId: 'f_spinach',     quantity: 1, checked: false, note: '' },
        { id: NW.genId(), foodId: 'f_greek_yogurt',quantity: 4, checked: true,  note: '' },
        { id: NW.genId(), foodId: 'f_oats',        quantity: 1, checked: false, note: '' },
        { id: NW.genId(), foodId: 'f_blueberries', quantity: 2, checked: false, note: '' },
      ],
    },
  ];

  /* ---------------------------------------------------------------- */
  /*  Demo log for today                                              */
  /* ---------------------------------------------------------------- */
  const ds = NW.today();
  const demoLog = [
    {
      id: NW.genId(),
      date: ds,
      meal: 'breakfast',
      foodId: 'f_oats',
      servings: 1.5,
      timestamp: Date.now() - 3600000 * 6,
    },
    {
      id: NW.genId(),
      date: ds,
      meal: 'breakfast',
      foodId: 'f_greek_yogurt',
      servings: 1,
      timestamp: Date.now() - 3600000 * 6,
    },
    {
      id: NW.genId(),
      date: ds,
      meal: 'breakfast',
      foodId: 'f_blueberries',
      servings: 0.75,
      timestamp: Date.now() - 3600000 * 6,
    },
    {
      id: NW.genId(),
      date: ds,
      meal: 'lunch',
      foodId: 'f_chicken',
      servings: 1.5,
      timestamp: Date.now() - 3600000 * 2,
    },
    {
      id: NW.genId(),
      date: ds,
      meal: 'lunch',
      foodId: 'f_brown_rice',
      servings: 1.5,
      timestamp: Date.now() - 3600000 * 2,
    },
    {
      id: NW.genId(),
      date: ds,
      meal: 'lunch',
      foodId: 'f_broccoli',
      servings: 1.5,
      timestamp: Date.now() - 3600000 * 2,
    },
  ];

  /* ---------------------------------------------------------------- */
  /*  Write to localStorage                                           */
  /* ---------------------------------------------------------------- */
  NW.store.set(NW.KEYS.foods, foods);
  NW.store.set(NW.KEYS.stores, stores);
  NW.store.set(NW.KEYS.prices, prices);
  NW.store.set(NW.KEYS.recipes, recipes);
  NW.store.set(NW.KEYS.shoppingLists, shoppingLists);
  NW.store.set(NW.KEYS.logs, demoLog);
  NW.store.set(NW.KEYS.seeded, true);

  console.log('NutriWise DB seeded ✓ — 30 foods, 5 stores, 3 recipes');
})();
