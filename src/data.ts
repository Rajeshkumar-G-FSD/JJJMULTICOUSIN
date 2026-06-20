import { FoodItem, FoodCategory, Testimonial, FAQItem } from "./types";

export const INITIAL_CATEGORIES: FoodCategory[] = [
  { id: "cat_1", name: "Breakfast", slug: "breakfast", order: 1 },
  { id: "cat_2", name: "Veg Starters", slug: "veg-starters", order: 2 },
  { id: "cat_3", name: "Non-Veg Starters", slug: "non-veg-starters", order: 3 },
  { id: "cat_4", name: "Soups", slug: "soups", order: 4 },
  { id: "cat_5", name: "Chinese", slug: "chinese", order: 5 },
  { id: "cat_6", name: "South Indian", slug: "south-indian", order: 6 },
  { id: "cat_7", name: "North Indian", slug: "north-indian", order: 7 },
  { id: "cat_8", name: "Tandoori", slug: "tandoori", order: 8 },
  { id: "cat_9", name: "Grill", slug: "grill", order: 9 },
  { id: "cat_10", name: "Biryani", slug: "biryani", order: 10 },
  { id: "cat_11", name: "Desserts", slug: "desserts", order: 11 },
  { id: "cat_12", name: "Beverages", slug: "beverages", order: 12 }
];

export const INITIAL_FOOD_ITEMS: FoodItem[] = [
  // Breakfast
  {
    id: "item_bf1",
    name: "Idli",
    category: "Breakfast",
    isVeg: true,
    description: "Soft & fluffy steamed rice cakes served with sambar and fresh coconut chutney.",
    price: 40,
    preparationTime: 5,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.8
  },
  {
    id: "item_bf2",
    name: "Mini Idli",
    category: "Breakfast",
    isVeg: true,
    description: "Bite-sized pocket button idlis drenched in native spiced ghee and sambar.",
    price: 60,
    preparationTime: 6,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.5
  },
  {
    id: "item_bf3",
    name: "Ghee Podi Idli",
    category: "Breakfast",
    isVeg: true,
    description: "Steamed idlis tossed with rich, hot melted ghee and authentic gun powder spices.",
    price: 70,
    preparationTime: 7,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isSpecial: true,
    rating: 4.9
  },
  {
    id: "item_bf4",
    name: "Plain Dosa",
    category: "Breakfast",
    isVeg: true,
    description: "Crispy, golden-thin fermented crepe made of rice and black lentils.",
    price: 50,
    preparationTime: 8,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.4
  },
  {
    id: "item_bf5",
    name: "Ghee Roast",
    category: "Breakfast",
    isVeg: true,
    description: "Ultra-crisp large paper crepe roasted perfectly with golden country ghee.",
    price: 90,
    preparationTime: 8,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isSpecial: true,
    rating: 4.9
  },
  {
    id: "item_bf6",
    name: "Masala Dosa",
    category: "Breakfast",
    isVeg: true,
    description: "Crispy dosa folded over a flavorful, mildly-spiced mash of tempered potatoes.",
    price: 90,
    preparationTime: 10,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.8
  },
  {
    id: "item_bf7",
    name: "Onion Dosa",
    category: "Breakfast",
    isVeg: true,
    description: "Savory crepe sprinkled with finely-chopped red onions and green chillies.",
    price: 80,
    preparationTime: 9,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.6
  },
  {
    id: "item_bf8",
    name: "Rava Dosa",
    category: "Breakfast",
    isVeg: true,
    description: "Super crispy, web-like traditional crepe made of semolina and fresh spices.",
    price: 90,
    preparationTime: 12,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.5
  },
  {
    id: "item_bf9",
    name: "Pongal",
    category: "Breakfast",
    isVeg: true,
    description: "Classic South Indian breakfast of rice and yellow moong lentils, tempered with black pepper, cumin, and fried cashews.",
    price: 70,
    preparationTime: 6,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.7
  },
  {
    id: "item_bf10",
    name: "Poori",
    category: "Breakfast",
    isVeg: true,
    description: "Puffed, deep-fried wheat flatbread (2 Pcs) served with savory spiced potato masala.",
    price: 80,
    preparationTime: 8,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.6
  },
  {
    id: "item_bf11",
    name: "Vada",
    category: "Breakfast",
    isVeg: true,
    description: "Crispy-edged, savory deep-fried donut made of black lentils, peppercorn, and fresh curry leaves.",
    price: 20,
    preparationTime: 4,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.8
  },
  {
    id: "item_bf12",
    name: "Upma",
    category: "Breakfast",
    isVeg: true,
    description: "Roasted coarse semolina cooked into a thick porridge with fresh vegetables and fried cashews.",
    price: 60,
    preparationTime: 6,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.2
  },
  {
    id: "item_bf13",
    name: "Chapati",
    category: "Breakfast",
    isVeg: true,
    description: "Soft, roasted whole wheat flatbreads (2 Pcs) served with coconut kurma and chutney.",
    price: 50,
    preparationTime: 8,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.3
  },
  {
    id: "item_bf14",
    name: "Parotta",
    category: "Breakfast",
    isVeg: true,
    description: "South Indian layered, multi-fold soft flaky pastry flatbread (1 Pc). Best paired with gravy.",
    price: 25,
    preparationTime: 9,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.7
  },
  {
    id: "item_bf15",
    name: "Kothu Parotta",
    category: "Breakfast",
    isVeg: true,
    description: "Street-inspired delicacy of shredded parotta minced with spiced onions, aromatic curries, and coriander.",
    price: 140,
    preparationTime: 12,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.9
  },

  // Veg Starters
  {
    id: "item_vs1",
    name: "Gobi Manchurian",
    category: "Veg Starters",
    isVeg: true,
    description: "Crispy cauliflower florets tossed in a sweet, tangy, and spicy Indo-Chinese dark glaze.",
    price: 150,
    preparationTime: 10,
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.6
  },
  {
    id: "item_vs2",
    name: "Baby Corn Manchurian",
    category: "Veg Starters",
    isVeg: true,
    description: "Crunchy fried tender baby corn fingers stir-fried with chillies, ginger, garlic, and scallions.",
    price: 160,
    preparationTime: 10,
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.5
  },
  {
    id: "item_vs3",
    name: "Paneer Tikka",
    category: "Veg Starters",
    isVeg: true,
    description: "Succulent cottage cheese cubes marinated in tandoori yogurt spice paste and grill-skewered.",
    price: 240,
    preparationTime: 15,
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.8
  },
  {
    id: "item_vs4",
    name: "Paneer 65",
    category: "Veg Starters",
    isVeg: true,
    description: "Deep-fried premium paneer cubes tossed in a spicy, fiery local red chilli and yogurt dressing.",
    price: 220,
    preparationTime: 12,
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.7
  },
  {
    id: "item_vs5",
    name: "Mushroom Pepper Fry",
    category: "Veg Starters",
    isVeg: true,
    description: "Fresh button mushrooms slow-cooked with freshly ground spicy black peppercorns and curry leaves.",
    price: 190,
    preparationTime: 11,
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isSpecial: true,
    rating: 4.8
  },

  // Non-Veg Starters
  {
    id: "item_nv1",
    name: "Chicken 65",
    category: "Non-Veg Starters",
    isVeg: false,
    description: "Crispy, juicy bite-sized chicken marinated in a secret southern spiced red hot rub.",
    price: 220,
    preparationTime: 12,
    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.9
  },
  {
    id: "item_nv2",
    name: "Chicken Pepper Fry",
    category: "Non-Veg Starters",
    isVeg: false,
    description: "Tender chicken pieces pan-charred with authentic heavy crushed black pepper, chillies, and fried curry leaves.",
    price: 240,
    preparationTime: 13,
    image: "https://images.unsplash.com/photo-1606502973842-f64bc278565f?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.7
  },
  {
    id: "item_nv3",
    name: "Chicken Lollipop",
    category: "Non-Veg Starters",
    isVeg: false,
    description: "Crispy chicken wings pulled down to custom drums, deep fried and coated in sweet-spicy garlic sauce.",
    price: 260,
    preparationTime: 14,
    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.8
  },
  {
    id: "item_nv4",
    name: "Dragon Chicken",
    category: "Non-Veg Starters",
    isVeg: false,
    description: "Crispy julienned chicken strips tossed with green cashews, sliced bell peppers, and sweet chili sauce.",
    price: 280,
    preparationTime: 15,
    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isSpecial: true,
    rating: 4.9
  },

  // Soups
  {
    id: "item_soup1",
    name: "Tomato Soup",
    category: "Soups",
    isVeg: true,
    description: "Velvety spiced tomato reduction with hints of basil, topped with crispy golden herb croutons.",
    price: 90,
    preparationTime: 8,
    image: "https://images.unsplash.com/photo-1547592165-e1d17fed6005?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.4
  },
  {
    id: "item_soup2",
    name: "Sweet Corn Soup",
    category: "Soups",
    isVeg: true,
    description: "Mild, creamy broth loaded with farm-fresh kernels and sweet golden corn snippets.",
    price: 110,
    preparationTime: 8,
    image: "https://images.unsplash.com/photo-1547592165-e1d17fed6005?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.3
  },
  {
    id: "item_soup5",
    name: "Chicken Clear Soup",
    category: "Soups",
    isVeg: false,
    description: "Clear healthy bone stock simmered with tender chicken shreds and cracked pepper.",
    price: 140,
    preparationTime: 10,
    image: "https://images.unsplash.com/photo-1547592165-e1d17fed6005?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.7
  },

  // Chinese
  {
    id: "item_cn1",
    name: "Veg Fried Rice",
    category: "Chinese",
    isVeg: true,
    description: "Premium wok-tossed long grain Basmati rice studded with finely minced vegetables.",
    price: 180,
    preparationTime: 12,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.4
  },
  {
    id: "item_cn5",
    name: "Chicken Fried Rice",
    category: "Chinese",
    isVeg: false,
    description: "Aromatic wok-charred long grain Basmati rice tossed with shredded rich chicken meat and egg ribbons.",
    price: 240,
    preparationTime: 14,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.8
  },

  // South Indian
  {
    id: "item_si1",
    name: "Meals",
    category: "South Indian",
    isVeg: true,
    description: "Grand traditional South Indian banquet with steamed rice, sambar, rasam, kootu, poriyal, curd, appalam, and sweet.",
    price: 180,
    preparationTime: 15,
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.9
  },
  {
    id: "item_si3",
    name: "Curd Rice",
    category: "South Indian",
    isVeg: true,
    description: "Soothing chilled creamed yogurt rice tempered with mustard, red chillies, ginger, and ruby pomegranate seeds.",
    price: 90,
    preparationTime: 5,
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.6
  },

  // North Indian
  {
    id: "item_ni1",
    name: "Butter Naan",
    category: "North Indian",
    isVeg: true,
    description: "Pillowy-soft, tandoor-baked flatbread glazed with generous pure Amul butter.",
    price: 50,
    preparationTime: 10,
    image: "https://images.unsplash.com/photo-1585938338392-50a59970d2ee?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.7
  },
  {
    id: "item_ni3",
    name: "Paneer Butter Masala",
    category: "North Indian",
    isVeg: true,
    description: "Soft cheese cubes swimming in an ultra-luxurious, sweet & spiced cashew tomato cream curry.",
    price: 260,
    preparationTime: 15,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.9
  },

  // Tandoori
  {
    id: "item_td1",
    name: "Tandoori Chicken Half",
    category: "Tandoori",
    isVeg: false,
    description: "Skewered bone-in skinless chicken marinated inside yogurt-pepper spice mix, clay oven tandoor charred.",
    price: 420,
    preparationTime: 20,
    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.7
  },
  {
    id: "item_td2",
    name: "Tandoori Chicken Full",
    category: "Tandoori",
    isVeg: false,
    description: "Full clay oven-roasted red hot chicken, bursting with smokey tandoor charcoal flavor.",
    price: 760,
    preparationTime: 25,
    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isSpecial: true,
    rating: 4.9
  },

  // Grill
  {
    id: "item_gr1",
    name: "Grill Chicken Half",
    category: "Grill",
    isVeg: false,
    description: "Succulent fire-grated golden chicken dressed in dynamic Arabian spices, served with fresh garlic garlic-toum.",
    price: 450,
    preparationTime: 18,
    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.8
  },

  // Biryani
  {
    id: "item_by1",
    name: "Veg Biryani",
    category: "Biryani",
    isVeg: true,
    description: "Slow-steamed dum Basmati layer rice cooked with aromatic spices and handpicked vegetables.",
    price: 180,
    preparationTime: 15,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.5
  },
  {
    id: "item_by4",
    name: "Chicken Biryani",
    category: "Biryani",
    isVeg: false,
    description: "Authentic, heavily-spiced aromatic dum chicken layer biryani, featuring tender thigh portion and egg.",
    price: 260,
    preparationTime: 15,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isPopular: true,
    rating: 4.9
  },
  {
    id: "item_by6",
    name: "Mutton Biryani",
    category: "Biryani",
    isVeg: false,
    description: "Royal slow-braised tender premium grass-fed lamb layered inside basmati spices, absolute royalty.",
    price: 360,
    preparationTime: 20,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    isSpecial: true,
    rating: 4.9
  },

  // Desserts
  {
    id: "item_ds1",
    name: "Gulab Jamun",
    category: "Desserts",
    isVeg: true,
    description: "Golden milk-solid round pastries soaked inside cardamom-infused sweet saffron sugar syrup (2 Pcs).",
    price: 80,
    preparationTime: 5,
    image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.7
  },
  {
    id: "item_ds3",
    name: "Brownie",
    category: "Desserts",
    isVeg: true,
    description: "Warm, rich dark Belgian chocolate fudge brownie, perfectly chewy on the edges.",
    price: 180,
    preparationTime: 6,
    image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.8
  },

  // Drinks
  {
    id: "item_dk1",
    name: "Tea",
    category: "Beverages",
    isVeg: true,
    description: "Stong house-blend cardamon infused local organic tea boiled with whole fresh milk.",
    price: 20,
    preparationTime: 4,
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.5
  },
  {
    id: "item_dk2",
    name: "Coffee",
    category: "Beverages",
    isVeg: true,
    description: "Aromatic frothy South Indian traditional filter decoction coffee.",
    price: 30,
    preparationTime: 4,
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.7
  },
  {
    id: "item_dk4",
    name: "Lassi",
    category: "Beverages",
    isVeg: true,
    description: "Sweet, heavy-whipped creamy Punjabi plain yogurt drink dressed with dynamic pistachios.",
    price: 80,
    preparationTime: 5,
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&auto=format&fit=crop&q=80",
    isAvailable: true,
    rating: 4.6
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t_1",
    name: "Sanjay Kumar",
    rating: 5,
    comment: "The Ghee Podi Idli and Chicken Dum Biryani are absolute masterpieces. Exceptional service and gorgeous, premium interior vibe!",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
  },
  {
    id: "t_2",
    name: "Aisha Rahman",
    rating: 5,
    comment: "Outstanding food and amazing live tracking! Visited with family and the digital integration makes ordering completely effortless.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
  },
  {
    id: "t_3",
    name: "Rohan Das",
    rating: 5,
    comment: "Pure visual masterpiece of a POS! The quick waiter servicing system means food arrives steaming hot in under 10 minutes.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
  }
];

export const FAQS: FAQItem[] = [
  {
    question: "What are your operating restaurant hours?",
    answer: "We are open daily from 7:00 AM to 11:30 PM, serving fresh breakfast, lunch, and spectacular multi-course dinners."
  },
  {
    question: "Can I pre-reserve tables online directly?",
    answer: "Yes! Use our customized premium table reservation widget in our landing portal to book instantly with zero extra fees."
  },
  {
    question: "Do you offer contact-free home delivery options?",
    answer: "Yes, you can place orders online and choose home delivery or click-and-collect takeouts with fully secure online payments."
  },
  {
    question: "Is there separate kitchen preparation spacing for Vegetarian items?",
    answer: "Absolutely. We maintain 100% strict dietary isolation with dedicated cookware, utensils, and chefs for vegetarian meals."
  }
];
