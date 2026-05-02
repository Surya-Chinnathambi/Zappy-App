export interface Product {
  id: string;
  name: string;
  price: number;
  mrp: number;
  unit: string;
  categoryId: string;
  image: string;
  inStock: boolean;
  tag?: string;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  image: any;
  color: string;
}

export const categories: Category[] = [
  {
    id: "fruits_vegetables",
    name: "Fruits & Veggies",
    image: require("@/assets/images/cat_fruits.png"),
    color: "#E8F5E9",
  },
  {
    id: "dairy_breakfast",
    name: "Dairy & Breakfast",
    image: require("@/assets/images/cat_dairy.png"),
    color: "#E3F2FD",
  },
  {
    id: "snacks_beverages",
    name: "Snacks & Drinks",
    image: require("@/assets/images/cat_snacks.png"),
    color: "#FFF3E0",
  },
  {
    id: "personal_care",
    name: "Personal Care",
    image: require("@/assets/images/cat_personal.png"),
    color: "#FCE4EC",
  },
  {
    id: "cleaning",
    name: "Cleaning Essentials",
    image: require("@/assets/images/cat_cleaning.png"),
    color: "#E1F5FE",
  },
  {
    id: "vegetables",
    name: "Fresh Vegetables",
    image: require("@/assets/images/cat_vegetables.png"),
    color: "#F1F8E9",
  },
];

export const products: Product[] = [
  // Fruits & Vegetables
  {
    id: "p1",
    name: "Fresh Bananas",
    price: 49,
    mrp: 60,
    unit: "1 dozen",
    categoryId: "fruits_vegetables",
    image: "https://picsum.photos/seed/bananas/300/300",
    inStock: true,
    tag: "bestseller",
    description: "Fresh and ripe bananas sourced directly from farms. Rich in potassium and natural energy.",
  },
  {
    id: "p2",
    name: "Red Apples",
    price: 149,
    mrp: 180,
    unit: "1 kg",
    categoryId: "fruits_vegetables",
    image: "https://picsum.photos/seed/apples/300/300",
    inStock: true,
    tag: "offer",
    description: "Crisp and sweet red apples. Great for snacking or making juice.",
  },
  {
    id: "p3",
    name: "Sweet Oranges",
    price: 89,
    mrp: 110,
    unit: "1 kg",
    categoryId: "fruits_vegetables",
    image: "https://picsum.photos/seed/oranges/300/300",
    inStock: true,
    description: "Juicy and vitamin C-rich oranges. Perfect for fresh juice.",
  },
  {
    id: "p4",
    name: "Watermelon",
    price: 79,
    mrp: 100,
    unit: "1 piece (~2 kg)",
    categoryId: "fruits_vegetables",
    image: "https://picsum.photos/seed/watermelon/300/300",
    inStock: true,
    tag: "new",
    description: "Fresh seasonal watermelon. Naturally sweet and hydrating.",
  },
  {
    id: "p5",
    name: "Alphonso Mangoes",
    price: 299,
    mrp: 380,
    unit: "6 pieces",
    categoryId: "fruits_vegetables",
    image: "https://picsum.photos/seed/mango/300/300",
    inStock: true,
    tag: "bestseller",
    description: "Premium Alphonso mangoes from Ratnagiri. The king of fruits.",
  },
  // Vegetables
  {
    id: "p6",
    name: "Fresh Tomatoes",
    price: 39,
    mrp: 55,
    unit: "500 g",
    categoryId: "vegetables",
    image: "https://picsum.photos/seed/tomatoes/300/300",
    inStock: true,
    description: "Farm-fresh tomatoes, perfect for curries and salads.",
  },
  {
    id: "p7",
    name: "Onions",
    price: 29,
    mrp: 40,
    unit: "1 kg",
    categoryId: "vegetables",
    image: "https://picsum.photos/seed/onions/300/300",
    inStock: true,
    tag: "bestseller",
    description: "Essential kitchen staple. Fresh and pungent onions.",
  },
  {
    id: "p8",
    name: "Potatoes",
    price: 35,
    mrp: 45,
    unit: "1 kg",
    categoryId: "vegetables",
    image: "https://picsum.photos/seed/potatoes/300/300",
    inStock: true,
    description: "Versatile fresh potatoes for all your cooking needs.",
  },
  {
    id: "p9",
    name: "Spinach (Palak)",
    price: 25,
    mrp: 35,
    unit: "250 g bunch",
    categoryId: "vegetables",
    image: "https://picsum.photos/seed/spinach/300/300",
    inStock: true,
    tag: "new",
    description: "Fresh green spinach leaves. Iron-rich and nutritious.",
  },
  {
    id: "p10",
    name: "Broccoli",
    price: 79,
    mrp: 100,
    unit: "500 g",
    categoryId: "vegetables",
    image: "https://picsum.photos/seed/broccoli/300/300",
    inStock: true,
    description: "Premium fresh broccoli. Great for stir-fries and salads.",
  },
  // Dairy & Breakfast
  {
    id: "p11",
    name: "Full Cream Milk",
    price: 62,
    mrp: 65,
    unit: "1 L",
    categoryId: "dairy_breakfast",
    image: "https://picsum.photos/seed/milk/300/300",
    inStock: true,
    tag: "bestseller",
    description: "Fresh full cream milk from Amul. Pasteurized and homogenized.",
  },
  {
    id: "p12",
    name: "Eggs (White)",
    price: 84,
    mrp: 96,
    unit: "12 pieces",
    categoryId: "dairy_breakfast",
    image: "https://picsum.photos/seed/eggs/300/300",
    inStock: true,
    description: "Farm-fresh white eggs. Rich in protein and vitamins.",
  },
  {
    id: "p13",
    name: "Greek Yogurt",
    price: 99,
    mrp: 120,
    unit: "400 g",
    categoryId: "dairy_breakfast",
    image: "https://picsum.photos/seed/yogurt/300/300",
    inStock: true,
    tag: "offer",
    description: "Thick and creamy Greek yogurt. High protein, low sugar.",
  },
  {
    id: "p14",
    name: "Amul Butter",
    price: 58,
    mrp: 62,
    unit: "100 g",
    categoryId: "dairy_breakfast",
    image: "https://picsum.photos/seed/butter/300/300",
    inStock: true,
    tag: "bestseller",
    description: "Original Amul butter. Perfect for bread, rotis and cooking.",
  },
  {
    id: "p15",
    name: "Cheddar Cheese Slice",
    price: 149,
    mrp: 170,
    unit: "200 g",
    categoryId: "dairy_breakfast",
    image: "https://picsum.photos/seed/cheese/300/300",
    inStock: true,
    description: "Processed cheddar cheese slices. Great for sandwiches.",
  },
  // Snacks & Beverages
  {
    id: "p16",
    name: "Lay's Classic Salted",
    price: 20,
    mrp: 20,
    unit: "52 g",
    categoryId: "snacks_beverages",
    image: "https://picsum.photos/seed/chips/300/300",
    inStock: true,
    tag: "bestseller",
    description: "America's favorite potato chips. Crispy and perfectly salted.",
  },
  {
    id: "p17",
    name: "Coca-Cola",
    price: 40,
    mrp: 40,
    unit: "750 ml",
    categoryId: "snacks_beverages",
    image: "https://picsum.photos/seed/cola/300/300",
    inStock: true,
    description: "The original Coca-Cola. Refreshing and fizzy.",
  },
  {
    id: "p18",
    name: "Oreo Biscuits",
    price: 35,
    mrp: 40,
    unit: "150 g",
    categoryId: "snacks_beverages",
    image: "https://picsum.photos/seed/oreo/300/300",
    inStock: true,
    tag: "offer",
    description: "Classic Oreo sandwich cookies with cream filling.",
  },
  {
    id: "p19",
    name: "Tropicana Orange",
    price: 89,
    mrp: 99,
    unit: "1 L",
    categoryId: "snacks_beverages",
    image: "https://picsum.photos/seed/juice/300/300",
    inStock: true,
    description: "100% fruit juice with no added preservatives.",
  },
  {
    id: "p20",
    name: "Haldiram's Mixture",
    price: 120,
    mrp: 140,
    unit: "400 g",
    categoryId: "snacks_beverages",
    image: "https://picsum.photos/seed/mixture/300/300",
    inStock: true,
    tag: "new",
    description: "Crispy and spicy Indian namkeen mix. Perfect tea-time snack.",
  },
  // Personal Care
  {
    id: "p21",
    name: "Dove Shampoo",
    price: 179,
    mrp: 220,
    unit: "340 ml",
    categoryId: "personal_care",
    image: "https://picsum.photos/seed/shampoo/300/300",
    inStock: true,
    tag: "offer",
    description: "Nourishing shampoo for smooth and silky hair.",
  },
  {
    id: "p22",
    name: "Colgate Toothpaste",
    price: 89,
    mrp: 110,
    unit: "200 g",
    categoryId: "personal_care",
    image: "https://picsum.photos/seed/toothpaste/300/300",
    inStock: true,
    tag: "bestseller",
    description: "Strong Teeth formula with calcium and minerals.",
  },
  {
    id: "p23",
    name: "Lifebuoy Soap",
    price: 32,
    mrp: 40,
    unit: "125 g",
    categoryId: "personal_care",
    image: "https://picsum.photos/seed/soap/300/300",
    inStock: true,
    description: "Antibacterial soap for 100% protection from germs.",
  },
  // Cleaning
  {
    id: "p24",
    name: "Vim Dishwash Liquid",
    price: 85,
    mrp: 100,
    unit: "750 ml",
    categoryId: "cleaning",
    image: "https://picsum.photos/seed/dishwash/300/300",
    inStock: true,
    tag: "bestseller",
    description: "Powerful grease-cutting dish wash liquid. Lemon fresh.",
  },
  {
    id: "p25",
    name: "Harpic Toilet Cleaner",
    price: 95,
    mrp: 120,
    unit: "500 ml",
    categoryId: "cleaning",
    image: "https://picsum.photos/seed/harpic/300/300",
    inStock: true,
    description: "Powerful toilet cleaner that kills 99.9% germs.",
  },
];

export const banners = [
  {
    id: "b1",
    title: "Fresh Groceries",
    subtitle: "Delivered in 10 minutes",
    image: require("@/assets/images/banner1.png"),
    color: "#0C831F",
  },
  {
    id: "b2",
    title: "Dairy Essentials",
    subtitle: "Farm fresh every day",
    image: require("@/assets/images/banner2.png"),
    color: "#1565C0",
  },
  {
    id: "b3",
    title: "Snacks & Beverages",
    subtitle: "Up to 40% off today",
    image: require("@/assets/images/banner3.png"),
    color: "#E65100",
  },
];

export const getFeaturedProducts = () =>
  products.filter((p) => p.tag === "bestseller").slice(0, 8);

export const getProductsByCategory = (categoryId: string) =>
  products.filter((p) => p.categoryId === categoryId);

export const getProductById = (id: string) =>
  products.find((p) => p.id === id);

export const searchProducts = (query: string) => {
  const q = query.toLowerCase();
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
  );
};
