/**
 * Seed script — adds 70+ products to the Zappy database via the API.
 * Run: node scripts/seed-products.mjs
 */

const BASE = "http://localhost:80/api";
const TOKEN = process.env.ADMIN_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJzdXBlcmFkbWluIiwicGhvbmUiOiI5OTk5OTk5OTk5IiwiaWF0IjoxNzc3ODA3MzA3LCJleHAiOjE3ODAzOTkzMDd9.lSGlxb7k16kWoYi4uhOuiane2k_1VGlMnMPy1Qr8b6w";

// Cat IDs: 1=Fruits&Veggies, 2=Dairy&Breakfast, 3=Snacks&Drinks, 4=Personal Care, 5=Cleaning, 6=Fresh Vegetables
const PRODUCTS = [
  // ── Fruits & Veggies (cat 1) ──────────────────────────────────────────
  { name: "Oranges", price: "79", mrp: "99", unit: "1 kg", categoryId: 1, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=400&q=80", description: "Fresh juicy oranges, rich in Vitamin C" },
  { name: "Green Grapes", price: "129", mrp: "159", unit: "500 g", categoryId: 1, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1423483641154-5411ec9c0ddf?w=400&q=80", description: "Sweet seedless green grapes" },
  { name: "Watermelon", price: "49", mrp: "59", unit: "1 kg", categoryId: 1, tag: "", imageUrl: "https://images.unsplash.com/photo-1563114773-84221bd62daa?w=400&q=80", description: "Fresh, chilled watermelon slices" },
  { name: "Pomegranate", price: "149", mrp: "179", unit: "500 g", categoryId: 1, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1621236378699-8597faf6a176?w=400&q=80", description: "Ruby red pomegranate seeds" },
  { name: "Kiwi", price: "199", mrp: "249", unit: "4 pieces", categoryId: 1, tag: "new", imageUrl: "https://images.unsplash.com/photo-1618897996318-5a901fa6ca71?w=400&q=80", description: "Imported New Zealand kiwi" },
  { name: "Papaya", price: "69", mrp: "89", unit: "1 piece (~500g)", categoryId: 1, tag: "", imageUrl: "https://images.unsplash.com/photo-1536918284462-8a5b30f83e83?w=400&q=80", description: "Sweet, ripe papaya" },
  { name: "Guava", price: "49", mrp: "59", unit: "500 g", categoryId: 1, tag: "", imageUrl: "https://images.unsplash.com/photo-1536519428-e2e3d9c60ea2?w=400&q=80", description: "Fresh white guava" },
  { name: "Strawberries", price: "149", mrp: "199", unit: "250 g", categoryId: 1, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&q=80", description: "Fresh strawberries, farm-picked" },
  { name: "Pineapple", price: "89", mrp: "109", unit: "1 piece", categoryId: 1, tag: "", imageUrl: "https://images.unsplash.com/photo-1490885578174-acda8905c2c6?w=400&q=80", description: "Ripe golden pineapple" },
  { name: "Pears", price: "129", mrp: "149", unit: "1 kg", categoryId: 1, tag: "", imageUrl: "https://images.unsplash.com/photo-1629093559261-f8f30cf84065?w=400&q=80", description: "Juicy green pears" },
  { name: "Coconut", price: "45", mrp: "55", unit: "1 piece", categoryId: 1, tag: "", imageUrl: "https://images.unsplash.com/photo-1580984969071-a8da5656c2fb?w=400&q=80", description: "Fresh tender coconut with water" },
  { name: "Lemon", price: "29", mrp: "39", unit: "6 pieces", categoryId: 1, tag: "", imageUrl: "https://images.unsplash.com/photo-1590502593747-42a996133562?w=400&q=80", description: "Fresh yellow lemons" },

  // ── Fresh Vegetables (cat 6) ──────────────────────────────────────────
  { name: "Carrots", price: "39", mrp: "49", unit: "500 g", categoryId: 6, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&q=80", description: "Fresh crunchy orange carrots" },
  { name: "Capsicum", price: "49", mrp: "59", unit: "3 pieces", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&q=80", description: "Crunchy mixed capsicums" },
  { name: "Spinach", price: "25", mrp: "35", unit: "250 g", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80", description: "Fresh green spinach leaves" },
  { name: "Cauliflower", price: "45", mrp: "55", unit: "1 piece", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400&q=80", description: "White fresh cauliflower" },
  { name: "Cabbage", price: "29", mrp: "39", unit: "1 piece (~500g)", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400&q=80", description: "Fresh green cabbage" },
  { name: "Peas", price: "69", mrp: "89", unit: "500 g", categoryId: 6, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=400&q=80", description: "Fresh green peas, shelled" },
  { name: "Cucumber", price: "29", mrp: "39", unit: "3 pieces", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1568584711271-6c929fb49b60?w=400&q=80", description: "Cool fresh cucumbers" },
  { name: "Bhindi (Okra)", price: "35", mrp: "45", unit: "250 g", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1627738668643-36e7e2d4a8d9?w=400&q=80", description: "Tender fresh bhindi" },
  { name: "Garlic", price: "25", mrp: "35", unit: "100 g", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1561136594-7f68af7a8d4b?w=400&q=80", description: "Fresh garlic bulbs" },
  { name: "Ginger", price: "20", mrp: "29", unit: "100 g", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400&q=80", description: "Fresh root ginger" },
  { name: "Green Chilli", price: "15", mrp: "25", unit: "100 g", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=400&q=80", description: "Fresh hot green chillies" },
  { name: "Beetroot", price: "35", mrp: "45", unit: "500 g", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1593105544559-ecb03bf76f82?w=400&q=80", description: "Fresh red beetroot" },
  { name: "French Beans", price: "45", mrp: "55", unit: "250 g", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1587462593756-7413bc2a4773?w=400&q=80", description: "Tender fresh French beans" },
  { name: "Broccoli", price: "79", mrp: "99", unit: "1 piece", categoryId: 6, tag: "new", imageUrl: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&q=80", description: "Fresh green broccoli" },
  { name: "Coriander", price: "15", mrp: "20", unit: "100 g bunch", categoryId: 6, tag: "", imageUrl: "https://images.unsplash.com/photo-1620574387735-3624d75b2dbc?w=400&q=80", description: "Fresh coriander leaves" },
  { name: "Mushrooms", price: "89", mrp: "109", unit: "200 g", categoryId: 6, tag: "new", imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80", description: "Fresh button mushrooms" },

  // ── Dairy & Breakfast (cat 2) ─────────────────────────────────────────
  { name: "Amul Curd", price: "29", mrp: "35", unit: "400 g", categoryId: 2, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1542528180-1c2803fa048c?w=400&q=80", description: "Fresh thick curd / yogurt" },
  { name: "Amul Paneer", price: "89", mrp: "110", unit: "200 g", categoryId: 2, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1571167530149-c1105da4c2b9?w=400&q=80", description: "Fresh soft paneer block" },
  { name: "Amul Ghee", price: "349", mrp: "420", unit: "500 ml", categoryId: 2, tag: "", imageUrl: "https://images.unsplash.com/photo-1631209121750-a9f656d8e57a?w=400&q=80", description: "Pure cow ghee, rich and aromatic" },
  { name: "Amul Cheese Slices", price: "139", mrp: "169", unit: "10 slices", categoryId: 2, tag: "", imageUrl: "https://images.unsplash.com/photo-1618164435735-413d3b066c9a?w=400&q=80", description: "Processed cheese slices for sandwiches" },
  { name: "Britannia Brown Bread", price: "45", mrp: "55", unit: "400 g", categoryId: 2, tag: "", imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80", description: "Whole wheat brown bread loaf" },
  { name: "Modern White Bread", price: "39", mrp: "45", unit: "400 g", categoryId: 2, tag: "", imageUrl: "https://images.unsplash.com/photo-1549931319-a545dcf3bc7c?w=400&q=80", description: "Soft white sandwich bread" },
  { name: "Quaker Oats", price: "179", mrp: "220", unit: "500 g", categoryId: 2, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400&q=80", description: "Rolled oats for healthy breakfast" },
  { name: "Kellogg's Cornflakes", price: "219", mrp: "265", unit: "500 g", categoryId: 2, tag: "", imageUrl: "https://images.unsplash.com/photo-1521483451569-e33803c0330c?w=400&q=80", description: "Crunchy breakfast cornflakes" },
  { name: "Kissan Peanut Butter", price: "199", mrp: "249", unit: "350 g", categoryId: 2, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=80", description: "Creamy peanut butter spread" },
  { name: "Nutella Hazelnut Spread", price: "389", mrp: "449", unit: "350 g", categoryId: 2, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1571111021195-ba7a674141cb?w=400&q=80", description: "Creamy hazelnut chocolate spread" },
  { name: "Epigamia Greek Yogurt", price: "59", mrp: "75", unit: "90 g", categoryId: 2, tag: "new", imageUrl: "https://images.unsplash.com/photo-1571167530149-c1105da4c2b9?w=400&q=80", description: "Thick creamy Greek yogurt" },
  { name: "Saffola Gold Oil", price: "179", mrp: "210", unit: "1 litre", categoryId: 2, tag: "", imageUrl: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80", description: "Refined blended cooking oil" },

  // ── Snacks & Drinks (cat 3) ───────────────────────────────────────────
  { name: "Kurkure Masala Munch", price: "20", mrp: "20", unit: "65 g", categoryId: 3, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80", description: "Crunchy masala corn snack" },
  { name: "Haldiram's Bhujia", price: "110", mrp: "130", unit: "200 g", categoryId: 3, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80", description: "Classic sev bhujia namkeen" },
  { name: "Maggi 2-Minute Noodles", price: "14", mrp: "14", unit: "70 g (1 pack)", categoryId: 3, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80", description: "Masala flavour instant noodles" },
  { name: "Sprite", price: "40", mrp: "40", unit: "750 ml", categoryId: 3, tag: "", imageUrl: "https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400&q=80", description: "Crisp lemon-lime soda" },
  { name: "Pepsi", price: "40", mrp: "40", unit: "750 ml", categoryId: 3, tag: "", imageUrl: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400&q=80", description: "Classic cola drink" },
  { name: "Tropicana Orange Juice", price: "89", mrp: "110", unit: "1 litre", categoryId: 3, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&q=80", description: "100% orange juice, no added sugar" },
  { name: "Maaza Mango Drink", price: "35", mrp: "40", unit: "600 ml", categoryId: 3, tag: "", imageUrl: "https://images.unsplash.com/photo-1547514701-42782101795e?w=400&q=80", description: "Refreshing mango nectar drink" },
  { name: "Good Day Butter Biscuits", price: "30", mrp: "35", unit: "100 g", categoryId: 3, tag: "", imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&q=80", description: "Buttery crunchy biscuits" },
  { name: "Parle-G Biscuits", price: "10", mrp: "10", unit: "100 g", categoryId: 3, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=80", description: "Glucose biscuits, India's favourite" },
  { name: "Red Bull Energy Drink", price: "125", mrp: "135", unit: "250 ml", categoryId: 3, tag: "new", imageUrl: "https://images.unsplash.com/photo-1573225342350-16731dd9bf83?w=400&q=80", description: "Energy drink with caffeine & taurine" },
  { name: "Britannia Bourbon", price: "25", mrp: "30", unit: "120 g", categoryId: 3, tag: "", imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&q=80", description: "Chocolate cream biscuits" },
  { name: "Lipton Green Tea", price: "199", mrp: "250", unit: "25 bags", categoryId: 3, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80", description: "Natural green tea bags" },
  { name: "Nescafé Classic Coffee", price: "179", mrp: "220", unit: "50 g", categoryId: 3, tag: "", imageUrl: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400&q=80", description: "Instant coffee powder" },
  { name: "Doritos Nacho Chips", price: "50", mrp: "60", unit: "70 g", categoryId: 3, tag: "new", imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80", description: "Crunchy triangle corn chips" },

  // ── Personal Care (cat 4) ─────────────────────────────────────────────
  { name: "Dove Beauty Soap", price: "49", mrp: "62", unit: "3 × 100g bars", categoryId: 4, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&q=80", description: "Moisturising beauty soap bar" },
  { name: "Head & Shoulders Shampoo", price: "179", mrp: "220", unit: "340 ml", categoryId: 4, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&q=80", description: "Anti-dandruff shampoo" },
  { name: "Dettol Hand Wash", price: "85", mrp: "99", unit: "200 ml pump", categoryId: 4, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80", description: "Antibacterial liquid hand wash" },
  { name: "Nivea Face Wash", price: "149", mrp: "189", unit: "100 ml", categoryId: 4, tag: "", imageUrl: "https://images.unsplash.com/photo-1556228852-80b6e5eeff06?w=400&q=80", description: "Gentle daily face wash" },
  { name: "Gillette Mach3 Razor", price: "199", mrp: "249", unit: "1 razor + 1 blade", categoryId: 4, tag: "", imageUrl: "https://images.unsplash.com/photo-1503380784-bcb7f4d46e2e?w=400&q=80", description: "3-blade precision razor" },
  { name: "Fogg Fresh Deo", price: "179", mrp: "225", unit: "120 ml", categoryId: 4, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4b4def?w=400&q=80", description: "Long-lasting body deodorant spray" },
  { name: "Vaseline Body Lotion", price: "199", mrp: "249", unit: "400 ml", categoryId: 4, tag: "", imageUrl: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80", description: "Deep moisturising body lotion" },
  { name: "Whisper Ultra Pads", price: "149", mrp: "185", unit: "15 pads", categoryId: 4, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80", description: "Ultra-thin feminine hygiene pads" },
  { name: "Band-Aid Bandages", price: "99", mrp: "120", unit: "20 strips", categoryId: 4, tag: "", imageUrl: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&q=80", description: "Flexible adhesive bandages" },
  { name: "Pantene Pro-V Conditioner", price: "165", mrp: "200", unit: "180 ml", categoryId: 4, tag: "", imageUrl: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&q=80", description: "Smooth and silky hair conditioner" },

  // ── Cleaning Essentials (cat 5) ────────────────────────────────────────
  { name: "Harpic Toilet Cleaner", price: "89", mrp: "110", unit: "500 ml", categoryId: 5, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80", description: "Powerful toilet bowl cleaner" },
  { name: "Colin Glass Cleaner", price: "119", mrp: "145", unit: "500 ml spray", categoryId: 5, tag: "", imageUrl: "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80", description: "Streak-free glass and surface cleaner" },
  { name: "Surf Excel Quick Wash", price: "169", mrp: "199", unit: "500 g", categoryId: 5, tag: "bestseller", imageUrl: "https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?w=400&q=80", description: "Detergent powder for tough stains" },
  { name: "Comfort Fabric Softener", price: "129", mrp: "160", unit: "800 ml", categoryId: 5, tag: "", imageUrl: "https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?w=400&q=80", description: "Fabric softener for soft clothes" },
  { name: "Lizol Floor Cleaner", price: "149", mrp: "180", unit: "975 ml", categoryId: 5, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80", description: "Disinfectant floor cleaner" },
  { name: "Scotch-Brite Scrubber", price: "49", mrp: "65", unit: "Pack of 2", categoryId: 5, tag: "", imageUrl: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80", description: "Heavy-duty scrubbing pad" },
  { name: "Odonil Room Freshener", price: "79", mrp: "99", unit: "75 g block", categoryId: 5, tag: "", imageUrl: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80", description: "Long-lasting room freshener" },
  { name: "Ariel Liquid Detergent", price: "299", mrp: "360", unit: "1 litre", categoryId: 5, tag: "offer", imageUrl: "https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?w=400&q=80", description: "Concentrated liquid laundry detergent" },
];

async function createProduct(product) {
  const res = await fetch(`${BASE}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${TOKEN}` },
    body: JSON.stringify({ ...product, active: true, inStock: true }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`${res.status}: ${err}`);
  }
  return res.json();
}

async function run() {
  console.log(`\n🌱 Seeding ${PRODUCTS.length} products...\n`);
  let ok = 0, fail = 0;
  for (const p of PRODUCTS) {
    try {
      await createProduct(p);
      console.log(`  ✅ ${p.name}`);
      ok++;
    } catch (e) {
      console.log(`  ❌ ${p.name}: ${e.message}`);
      fail++;
    }
  }
  console.log(`\n✨ Done! ${ok} added, ${fail} failed.\n`);
}

run();
