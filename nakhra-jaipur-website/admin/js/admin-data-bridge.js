/**
 * NAKHRA JAIPUR ADMIN DATA BRIDGE
 * Centralized data management, localStorage persistence, and live synchronization
 * between the Admin Panel and the Nakhra Jaipur Storefront.
 */

const STORAGE_KEYS = {
  PRODUCTS: 'NAKHRA_PRODUCTS',
  PROMOTIONS: 'NAKHRA_PROMOTIONS',
  COUPONS: 'NAKHRA_COUPONS',
  ORDERS: 'NAKHRA_ORDERS',
  SETTINGS: 'NAKHRA_SETTINGS'
};

// Default Products Catalog
const DEFAULT_PRODUCTS = [
  {
    id: "jp-101",
    brand: "Sanganer Heritage Studio",
    title: "Jaipuri Sanganeri Hand-Block Print Mulmul Anarkali Kurta Set with Dupatta",
    shortTitle: "Sanganeri Block Print Cotton Anarkali Set",
    category: "Women Kurtas & Suits",
    gender: "Women",
    craft: "Sanganeri Block Print",
    price: 1299,
    mrp: 3299,
    discountPct: 61,
    upiPrice: 1249,
    rating: 4.7,
    ratingCount: 1842,
    image: "assets/images/jp-101-sanganeri-anarkali.jpg",
    badge: "GI Tagged Sanganeri",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Blush Rose Pink", hex: "#f4a7b9" },
      { name: "Ivory Marigold", hex: "#f5e6c8" },
      { name: "Pistachio Mint", hex: "#c5e1a5" }
    ],
    seller: {
      name: "Sanganer Handblock Weavers Co-op, Jaipur",
      rating: 4.6,
      followers: "14.2k",
      productsSold: "28,400+"
    },
    specs: {
      "Fabric": "100% Pure Jaipuri 60x60 Cambric & Mulmul Cotton",
      "Shape & Cut": "Flared Kalidar Anarkali with Palazzo & 2.25m Dupatta",
      "Print Technique": "Traditional Teakwood Hand-Block Print (Natural Vegetable Dyes)",
      "Neck / Sleeve": "V-Neck with Gotta Piping / Three-Quarter Sleeves",
      "Occasion": "Festive, Daily Ethnic, Office & Haldi/Mehendi",
      "Wash Care": "Gentle Hand Wash Separately in Cold Water",
      "Origin Cluster": "Sanganer, Jaipur (Rajasthan)"
    },
    fitMetrics: { trueToSize: 91, fabricQuality: 95, colorAccuracy: 92 },
    reviews: [
      { user: "Priya Rathore (Jaipur)", rating: 5, size: "M", date: "2 days ago", text: "Pure soft mulmul cotton! Exactly like the boutiques in Bapu Bazaar but at half the price. The dupatta length is full 2.25 meters.", helpful: 42 },
      { user: "Neha Verma (Gurgaon)", rating: 5, size: "L", date: "1 week ago", text: "Wore this to office ethnic day and got 10+ compliments. Zero color bleed on first wash and super breathable.", helpful: 19 }
    ]
  },
  {
    id: "jp-102",
    brand: "Johari Royal Couture",
    title: "Crimson & Mustard Rajasthani Bandhani Silk Saree with Heavy Gota Patti Border",
    shortTitle: "Royal Bandhani Silk Gota Patti Saree",
    category: "Sarees & Lehengas",
    gender: "Women",
    craft: "Bandhani & Gota Patti",
    price: 1899,
    mrp: 4999,
    discountPct: 62,
    upiPrice: 1849,
    rating: 4.8,
    ratingCount: 1290,
    image: "assets/images/jp-102-bandhani-saree.jpg",
    badge: "Johari Bazaar Bestseller",
    sizes: ["Free Size"],
    colors: [
      { name: "Crimson & Mustard Gold", hex: "#9b111e" },
      { name: "Rani Pink & Kesariya", hex: "#d81b60" }
    ],
    seller: {
      name: "Johari Bazaar Zari & Bandhej House, Jaipur",
      rating: 4.8,
      followers: "22.8k",
      productsSold: "19,100+"
    },
    specs: {
      "Fabric": "Art Gajji Silk with Rich Zari Pallu (5.5m Saree + 0.8m Blouse Piece)",
      "Craftsmanship": "Hand-Tied Rai Daana Bandhani with Authentic Jaipuri Gota Patti Border",
      "Border & Pallu": "Heavy Gold Zardozi & Gota Patti Applique Work",
      "Blouse Included": "Yes, Unstitched Embroidered Silk Blouse Piece (80 cm)",
      "Occasion": "Weddings, Karwa Chauth, Diwali, Pujas & Royal Celebrations",
      "Wash Care": "Dry Clean Only",
      "Origin Cluster": "Johari Bazaar, Pink City Jaipur"
    },
    fitMetrics: { trueToSize: 96, fabricQuality: 94, colorAccuracy: 95 },
    reviews: [
      { user: "Kavita Shekhawat (Udaipur)", rating: 5, size: "Free Size", date: "4 days ago", text: "The Gota Patti work on the border looks so royal and expensive! Draped effortlessly for a family wedding.", helpful: 64 },
      { user: "Ritu Agarwal (Delhi)", rating: 5, size: "Free Size", date: "2 weeks ago", text: "Authentic Rajasthani Bandhej vibrancy. Comes with a heavy embroidered blouse piece too.", helpful: 31 }
    ]
  },
  {
    id: "jp-103",
    brand: "Bagru Artisans Co.",
    title: "Men's Bagru Natural Indigo Hand-Block Printed Dabu Straight Cotton Kurta",
    shortTitle: "Bagru Indigo Hand-Block Men's Kurta",
    category: "Men Ethnic",
    gender: "Men",
    craft: "Bagru Indigo Dabu",
    price: 899,
    mrp: 2199,
    discountPct: 59,
    upiPrice: 849,
    rating: 4.6,
    ratingCount: 965,
    image: "assets/images/jp-103-bagru-indigo-kurta.jpg",
    badge: "Natural Indigo Dye",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Natural Bagru Indigo", hex: "#1e3a5f" },
      { name: "Kashish Charcoal Blue", hex: "#37474f" }
    ],
    seller: {
      name: "Chhipa Mohalla Bagru Craft Collective",
      rating: 4.7,
      followers: "9.4k",
      productsSold: "15,300+"
    },
    specs: {
      "Fabric": "100% Pure Slub Cotton (Breathable All-Season Weave)",
      "Print Technique": "Authentic Bagru Dabu Mud-Resist & Natural Indigo Vat Dye",
      "Neck & Placket": "Mandarin Collar with Wooden Buttons & Side Pockets",
      "Sleeve Length": "Full Sleeves with Geometric Border Panel",
      "Fit Type": "Regular Comfort Straight Fit",
      "Wash Care": "Wash Separately first 2 times (Natural Indigo characteristic)",
      "Origin Cluster": "Bagru Village, Jaipur District"
    },
    fitMetrics: { trueToSize: 89, fabricQuality: 93, colorAccuracy: 94 },
    reviews: [
      { user: "Vikramaditya Singh (Jaipur)", rating: 5, size: "L", date: "3 days ago", text: "Genuine Bagru Dabu print! You can tell it's real handblock and not screen print. Fits great on shoulders.", helpful: 27 },
      { user: "Rohan Mehta (Mumbai)", rating: 4, size: "XL", date: "1 week ago", text: "Super classy with white churidar or jeans. Very comfortable cotton for humid weather.", helpful: 15 }
    ]
  },
  {
    id: "jp-104",
    brand: "Gulabi Nagari Studio",
    title: "Festive Multi-Color Jaipuri Leheriya Georgette Suit Set with Zari Neckline",
    shortTitle: "Jaipuri Pachrangi Leheriya Suit Set",
    category: "Women Kurtas & Suits",
    gender: "Women",
    craft: "Leheriya Festive",
    price: 1399,
    mrp: 3499,
    discountPct: 60,
    upiPrice: 1349,
    rating: 4.6,
    ratingCount: 1540,
    image: "assets/images/jp-104-leheriya-suit.jpg",
    badge: "Teej & Festive Special",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Pachrangi Rani & Turquoise", hex: "#e91e63" },
      { name: "Mango Yellow & Coral", hex: "#ff9800" }
    ],
    seller: {
      name: "Bapu Bazaar Ethnic Emporium, Jaipur",
      rating: 4.5,
      followers: "18.1k",
      productsSold: "31,200+"
    },
    specs: {
      "Fabric": "Faux Georgette Kurta with Soft Santoon Inner Lining & Silk Pant",
      "Print / Pattern": "Traditional Jaipuri Panchrangi (5-Color) Diagonal Leheriya",
      "Embroidery": "Intricate Marodi Zari & Sequins Handwork on Yoke & Dupatta Border",
      "Set Contents": "1 Kurta + 1 Silk Straight Pant + 1 Gota-Edged Leheriya Dupatta",
      "Occasion": "Festivals, Teej, Rakhi, Haldi & Family Gatherings",
      "Wash Care": "Gentle Hand Wash or Dry Clean",
      "Origin Cluster": "Bapu Bazaar, Jaipur"
    },
    fitMetrics: { trueToSize: 88, fabricQuality: 91, colorAccuracy: 96 },
    reviews: [
      { user: "Pooja Khandelwal (Kota)", rating: 5, size: "M", date: "5 days ago", text: "Colors are even brighter in person! The cotton lining inside makes it super comfortable to wear all day.", helpful: 38 },
      { user: "Sneha Joshi (Pune)", rating: 5, size: "S", date: "2 weeks ago", text: "Full festive vibes at a Meesho budget price with Myntra boutique finishing!", helpful: 21 }
    ]
  },
  {
    id: "jp-105",
    brand: "Anokhi Craft Inspired",
    title: "Jaipuri Reversible Quilted Hand-Block Print Cotton Ethnic Jacket (Bundi/Shrug)",
    shortTitle: "Jaipuri Reversible Quilted Cotton Jacket",
    category: "Jackets & Co-ords",
    gender: "Women",
    craft: "Sanganeri Block Print",
    price: 1099,
    mrp: 2599,
    discountPct: 58,
    upiPrice: 1049,
    rating: 4.7,
    ratingCount: 820,
    image: "assets/images/jp-105-quilted-jacket.jpg",
    badge: "2-in-1 Reversible",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Teal & Terracotta Floral", hex: "#00695c" },
      { name: "Indigo & Crimson Buti", hex: "#283593" }
    ],
    seller: {
      name: "Amber Road Quilting & Block Artisans",
      rating: 4.7,
      followers: "11.5k",
      productsSold: "12,900+"
    },
    specs: {
      "Fabric": "100% Pure Organic Cotton Outer & Inner with Surgical Cotton Batting",
      "Special Feature": "Fully Reversible (Mughal Floral Block Print on Side A, Dabu Stripe on Side B)",
      "Stitching": "Fine Running Kantha-Style Quilting Stitch with Mandarin Collar",
      "Styling": "Layer over Kurtas, Sarees, White Shirts, or Denim",
      "Occasion": "Autumn/Winter Ethnic, Travel, Workwear & Indie Fusion",
      "Wash Care": "Cold Machine Wash on Gentle Cycle",
      "Origin Cluster": "Amer Road, Jaipur"
    },
    fitMetrics: { trueToSize: 93, fabricQuality: 96, colorAccuracy: 94 },
    reviews: [
      { user: "Aditi Chatterjee (Kolkata)", rating: 5, size: "M", date: "1 day ago", text: "Famous Jaipur quilted jacket! So lightweight yet cozy, and both reversible sides have gorgeous prints.", helpful: 49 },
      { user: "Meera Nair (Bengaluru)", rating: 5, size: "L", date: "6 days ago", text: "Looks amazing over solid kurtas as well as jeans. Stitching quality is top-notch.", helpful: 18 }
    ]
  },
  {
    id: "jp-106",
    brand: "Amer Palace Couturiers",
    title: "Pink City Emerald Green & Gold Zardozi Mirror-Work Festive Lehenga Choli",
    shortTitle: "Jaipuri Zardozi & Gota Patti Lehenga Set",
    category: "Sarees & Lehengas",
    gender: "Women",
    craft: "Zardozi & Mirror Work",
    price: 2999,
    mrp: 7999,
    discountPct: 63,
    upiPrice: 2949,
    rating: 4.9,
    ratingCount: 640,
    image: "assets/images/jp-106-bridal-lehenga.jpg",
    badge: "Bridal & Sangeet Edit",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Royal Panna Emerald & Gold", hex: "#0b6623" },
      { name: "Maharani Wine Maroon", hex: "#5c0632" }
    ],
    seller: {
      name: "Tripolia Bazaar Bridal Karkhana, Jaipur",
      rating: 4.9,
      followers: "31.0k",
      productsSold: "8,700+"
    },
    specs: {
      "Fabric": "Heavy Raw Silk Lehenga with Can-Can Net Inner & Organza Zari Dupatta",
      "Craftsmanship": "Jaipuri Zardozi, Real Foil Mirror Work & Architectural Arch Motifs",
      "Flair (Ghera)": "4.2 Meter Grand Royal Kalidar Ghera",
      "Package Contains": "Stitched Lehenga + Ready-to-Wear Padded Choli + Scalloped Dupatta",
      "Occasion": "Bridal, Sangeet, Reception & Royal Rajasthani Weddings",
      "Wash Care": "Professional Dry Clean Only",
      "Origin Cluster": "Tripolia & Kishanpole Bazaar, Jaipur"
    },
    fitMetrics: { trueToSize: 90, fabricQuality: 98, colorAccuracy: 97 },
    reviews: [
      { user: "Divya Rajawat (Jodhpur)", rating: 5, size: "M", date: "3 days ago", text: "Unbelievable quality for ₹2,999! In Chandni Chowk or Johari Bazaar showrooms this easily retails for ₹9,000+.", helpful: 83 },
      { user: "Simran Kaur (Chandigarh)", rating: 5, size: "L", date: "1 week ago", text: "The 4.2m ghera twirls like a dream. Stitched blouse fitted accurately as per size chart.", helpful: 41 }
    ]
  },
  {
    id: "jp-107",
    brand: "Sanganer Heritage Studio",
    title: "Contemporary Jaipuri Mulmul Cotton Botanical Block-Print Tunic & Trouser Co-ord Set",
    shortTitle: "Jaipuri Mulmul Block-Print Co-ord Set",
    category: "Jackets & Co-ords",
    gender: "Women",
    craft: "Sanganeri Block Print",
    price: 799,
    mrp: 1999,
    discountPct: 60,
    upiPrice: 749,
    rating: 4.5,
    ratingCount: 2150,
    image: "assets/images/jp-107-mulmul-coord.jpg",
    badge: "Lowest Price Bestseller",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Ivory & Mustard Marigold", hex: "#e6b800" },
      { name: "Powder Blue & Sage", hex: "#90caf9" }
    ],
    seller: {
      name: "Sanganer Handblock Weavers Co-op, Jaipur",
      rating: 4.6,
      followers: "14.2k",
      productsSold: "28,400+"
    },
    specs: {
      "Fabric": "100% Feather-Soft Jaipuri Malmal (Mulmul) Cotton",
      "Set Includes": "1 V-Neck Botanical Block Print Tunic Top + 1 Printed Cigarette Pant with Pockets",
      "Print Technique": "Hand-Stamped Mughal Botanical Motifs in Mustard & Sage",
      "Comfort Features": "Elasticated Waistband with Drawstring & 2 Deep Utility Pockets",
      "Occasion": "Summer Daily Wear, Resort Travel, WFH & Casual Outings",
      "Wash Care": "Machine or Hand Wash Cold",
      "Origin Cluster": "Sanganer, Jaipur"
    },
    fitMetrics: { trueToSize: 94, fabricQuality: 92, colorAccuracy: 95 },
    reviews: [
      { user: "Shruti Bansal (Noida)", rating: 5, size: "M", date: "Yesterday", text: "At ₹749 with UPI offer, this is a steal! Softest mulmul cotton for summers and has deep phone pockets.", helpful: 56 },
      { user: "Ankita Rao (Hyderabad)", rating: 4, size: "L", date: "5 days ago", text: "Very chic indo-western co-ord look. Ordering the second color too!", helpful: 22 }
    ]
  },
  {
    id: "jp-108",
    brand: "Rajputana Menswear",
    title: "Men's Royal Rajasthani Angrakha Style Festive Cotton-Silk Kurta with Tassel Ties",
    shortTitle: "Rajasthani Angrakha Festive Men's Kurta",
    category: "Men Ethnic",
    gender: "Men",
    craft: "Zardozi & Mirror Work",
    price: 1499,
    mrp: 3699,
    discountPct: 59,
    upiPrice: 1449,
    rating: 4.8,
    ratingCount: 730,
    image: "assets/images/jp-108-angrakha-kurta.jpg",
    badge: "Royal Rajputana Cut",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Royal Ivory & Maroon", hex: "#800020" },
      { name: "Champagne Gold & Emerald", hex: "#c5a059" }
    ],
    seller: {
      name: "MI Road Royal Sherwani & Kurta Studio, Jaipur",
      rating: 4.8,
      followers: "16.7k",
      productsSold: "11,200+"
    },
    specs: {
      "Fabric": "Lustrous Chanderi Cotton-Silk Blend with Soft Cotton Lining",
      "Design Styling": "Traditional Overlapping Rajasthani Angrakha Cut with Handcrafted Latkan Tassels",
      "Border Detail": "Woven Maroon & Gold Geometric Block-Inspired Jacquard Trim",
      "Set Includes": "1 Angrakha Kurta + 1 Matching Maroon Churidar Pyjama",
      "Occasion": "Sangeet, Diwali, Garba, Weddings & Cultural Events",
      "Wash Care": "Dry Clean Recommended",
      "Origin Cluster": "M.I. Road, Jaipur"
    },
    fitMetrics: { trueToSize: 92, fabricQuality: 96, colorAccuracy: 95 },
    reviews: [
      { user: "Harshvardhan Rathore (Jaipur)", rating: 5, size: "L", date: "4 days ago", text: "Proper heritage Angrakha styling! The maroon latkans and pocket square detail make it stand out in weddings.", helpful: 39 },
      { user: "Karan Malhotra (Gurgaon)", rating: 5, size: "M", date: "2 weeks ago", text: "Comes with the maroon churidar included. Fabric has a rich festive sheen without feeling heavy.", helpful: 17 }
    ]
  },
  {
    id: "jp-109",
    brand: "Sanganer Royal Heritage Living",
    title: "Authentic Jaipuri Sanganeri Hand-Block Print 100% Pure Cotton King Size Bedsheet with 2 Pillow Covers",
    shortTitle: "Sanganeri Handblock Cotton King Bedsheet Set",
    category: "Sanganeri Bedsheets",
    gender: "Home",
    craft: "Sanganeri Block Print",
    price: 999,
    mrp: 2499,
    discountPct: 60,
    upiPrice: 949,
    rating: 4.8,
    ratingCount: 1420,
    image: "assets/images/jp-109-sanganeri-bedsheet.jpg",
    badge: "GI Tagged Sanganer Hub",
    sizes: ["King (108x108 in)", "Queen (90x100 in)", "Single (60x90 in)"],
    colors: [
      { name: "Mughal Indigo Buta", hex: "#1e3a5f" },
      { name: "Jaipuri Gulabi Marigold", hex: "#e91e63" },
      { name: "Kashish Sage Green", hex: "#556b2f" }
    ],
    seller: {
      name: "Sanganer Handblock Home Textiles Co-op, Jaipur",
      rating: 4.8,
      followers: "24.5k",
      productsSold: "42,000+"
    },
    specs: {
      "Fabric": "100% Pure Premium Jaipuri 200 TC Percale Breathable Cotton",
      "Dimensions": "King Size: 108 x 108 inches (274 x 274 cm) • Pillow Covers: 18 x 28 inches",
      "Package Contents": "1 Double King Bed Sheet + 2 Matching Pillow Covers with Flap Closure",
      "Print Technique": "Traditional Hand Carved Teakwood Block Stamp using Fast Eco Vegetable Dyes",
      "Color Fastness": "Guaranteed 100% Fast Colors (Pre-washed & Pre-shrunk)",
      "Wash Care": "Machine Wash Warm or Cold • Do Not Bleach • Dry in Shade",
      "Origin Cluster": "Sanganer Artisan Cluster, Jaipur (Rajasthan)"
    },
    fitMetrics: { trueToSize: 98, fabricQuality: 97, colorAccuracy: 96 },
    reviews: [
      { user: "Meenakshi Agarwal (Jaipur)", rating: 5, size: "King (108x108 in)", date: "2 days ago", text: "Pure authentic Sanganeri cotton! Super soft after first wash, covers our 8-inch king mattress with ample tuck-in.", helpful: 58 },
      { user: "Pooja Malhotra (Bengaluru)", rating: 5, size: "Queen (90x100 in)", date: "1 week ago", text: "Colors are bright and elegant. Real hand block print smells like authentic traditional textile. Zero shrinkage!", helpful: 34 }
    ]
  },
  {
    id: "jp-110",
    brand: "Johari Mahal Home Living",
    title: "Jaipuri Botanical Floral Dabu & Sanganeri Handblock Cotton Double Bedsheet with Reversible Flap Pillows",
    shortTitle: "Jaipuri Botanical Floral Block Print Bedsheet",
    category: "Sanganeri Bedsheets",
    gender: "Home",
    craft: "Sanganeri Block Print",
    price: 1199,
    mrp: 2999,
    discountPct: 60,
    upiPrice: 1149,
    rating: 4.9,
    ratingCount: 890,
    image: "assets/images/jp-110-sanganeri-bedsheet.jpg",
    badge: "Export Quality 250 TC",
    sizes: ["King (108x108 in)", "Queen (90x100 in)"],
    colors: [
      { name: "Terracotta & Olive Botanical", hex: "#d35400" },
      { name: "Mustard & Charcoal Jaal", hex: "#e6b800" }
    ],
    seller: {
      name: "Pink City Master Weavers & Block Artisans",
      rating: 4.9,
      followers: "19.8k",
      productsSold: "21,500+"
    },
    specs: {
      "Fabric": "Export Quality 250 Thread Count 100% Combed Cotton",
      "Dimensions": "Super King Size: 108 x 108 inches • Pillow Covers: 19 x 29 inches",
      "Package Contents": "1 Super King Bedsheet + 2 Coordinated Reversible Pillow Cases",
      "Print Technique": "Mughal Tree of Life & Delicate Botanical Vine Handblock Print",
      "Texture & Feel": "Crisp yet butter-soft hotel quality touch",
      "Wash Care": "Machine Wash Cold Separately, Gentle Cycle",
      "Origin Cluster": "Bapu Bazaar & Sanganer Hub, Jaipur"
    },
    fitMetrics: { trueToSize: 96, fabricQuality: 98, colorAccuracy: 95 },
    reviews: [
      { user: "Swati Sengupta (Kolkata)", rating: 5, size: "King (108x108 in)", date: "3 days ago", text: "The Mughal botanical motifs give such a royal boutique hotel vibe to the master bedroom. Worth every rupee!", helpful: 41 },
      { user: "Divya Nambiar (Mumbai)", rating: 5, size: "Queen (90x100 in)", date: "5 days ago", text: "Quality is far superior to standard market prints. Thick, breathable, and stays in place without slipping.", helpful: 26 }
    ]
  }
];

// Default Coupons
const DEFAULT_COUPONS = {
  "JAIPUR20": { code: "JAIPUR20", type: "percent", value: 20, minOrder: 1200, desc: "20% OFF on orders above ₹1,200", active: true },
  "MEESHODEAL": { code: "MEESHODEAL", type: "flat", value: 250, minOrder: 1500, desc: "Flat ₹250 OFF on orders above ₹1,500", active: true },
  "FIRSTBUY": { code: "FIRSTBUY", type: "flat", value: 150, minOrder: 699, desc: "Flat ₹150 OFF on your first Jaipur order", active: true },
  "ROYAL500": { code: "ROYAL500", type: "flat", value: 500, minOrder: 2999, desc: "Flat ₹500 OFF on Royal Lehengas & Sarees", active: true }
};

// Default Promotions & Banners
const DEFAULT_PROMOTIONS = {
  promotionName: "Pink City Heritage Mela",
  tickerEnabled: true,
  tickerBadge: "Pink City Mela",
  tickerText: "Direct from Sanganer, Bagru & Johari Bazaar Artisans • Flat 40–65% OFF + COD Available!",
  tickerCoupon1: "JAIPUR20",
  tickerCoupon2: "MEESHODEAL",
  heroBadge: "🏛️ Direct From Jaipur Karkhanas • 100% Handcrafted Heritage",
  heroTitle: "The Royal Jaipur Ethnic Wardrobe",
  heroSubtitle: "Shop GI-tagged Sanganeri Mulmul Kurtas, Bagru Natural Indigo Prints, Johari Bazaar Bandhani Sarees & Festive Zardozi Lehengas with Myntra-grade quality checks and Meesho-style direct factory prices.",
  trustBadge1Title: "7 Days",
  trustBadge1Subtitle: "Easy Returns",
  trustBadge2Title: "COD Available",
  trustBadge2Subtitle: "Pay on Delivery",
  trustBadge3Title: "Lowest ₹",
  trustBadge3Subtitle: "Factory Direct",
  upiDiscountAmount: 50,
  upiOfferActive: true,
  artisanFundDonation: 10,
  giftWrapCharge: 30
};

// Default Sample Orders
const DEFAULT_ORDERS = [
  {
    orderId: "NJP-849201",
    date: "Today, 10:30 AM",
    customer: "Ananya Sharma",
    phone: "+91 98290 11223",
    email: "ananya.jaipur@example.com",
    address: "Flat 402, Royal Residency, C-Scheme",
    city: "Jaipur",
    pincode: "302001",
    payMode: "UPI",
    totalPaid: 1249,
    totalSaved: 2050,
    status: "Packed at Sanganer Hub, Jaipur — Ready for Dispatch",
    items: [
      {
        productId: "jp-101",
        title: "Sanganeri Block Print Cotton Anarkali Set",
        image: "assets/images/jp-101-sanganeri-anarkali.jpg",
        size: "M",
        color: "Blush Rose Pink",
        qty: 1,
        price: 1249
      }
    ]
  }
];

// Default Store Settings
const DEFAULT_SETTINGS = {
  storeName: "NAKHRA JAIPUR",
  storeTagline: "Authentic Pink City Ethnic Wear Store (Myntra & Meesho Style)",
  supportPhone: "+91 141 257 8900",
  supportEmail: "support@nakhrajaipur.com",
  storeAddress: "Bapu Bazaar, Johari Bazaar & Sanganer Hub, Jaipur, Rajasthan 302003",
  currency: "INR (₹)",
  freeShippingThreshold: 0
};

// Data Bridge Service Object
const AdminDataBridge = {
  // Safe localStorage helper
  getItem(key, defaultVal) {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : defaultVal;
    } catch (e) {
      console.error(`Error reading ${key} from storage:`, e);
      return defaultVal;
    }
  },

  setItem(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      this.broadcast(key, value);
      return true;
    } catch (e) {
      console.error(`Error saving ${key} to storage:`, e);
      return false;
    }
  },

  broadcast(key, data) {
    // Dispatch local custom event for current window
    window.dispatchEvent(new CustomEvent('nakhra_data_update', { detail: { key, data } }));
  },

  // Initialize all storage keys with defaults if not present
  initDefaults() {
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
      this.setItem(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    } else {
      // Ensure new categories like Bedsheets (jp-109, jp-110) are included
      try {
        const currentProds = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS));
        if (Array.isArray(currentProds)) {
          let updated = false;
          DEFAULT_PRODUCTS.forEach(dp => {
            if (!currentProds.some(p => p.id === dp.id)) {
              currentProds.push(dp);
              updated = true;
            }
          });
          if (updated) {
            this.setItem(STORAGE_KEYS.PRODUCTS, currentProds);
          }
        }
      } catch (e) {
        console.error("Error migrating products storage:", e);
      }
    }
    if (!localStorage.getItem(STORAGE_KEYS.PROMOTIONS)) {
      this.setItem(STORAGE_KEYS.PROMOTIONS, DEFAULT_PROMOTIONS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.COUPONS)) {
      this.setItem(STORAGE_KEYS.COUPONS, DEFAULT_COUPONS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
      this.setItem(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      this.setItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    }
  },

  // PRODUCTS CRUD
  getProducts() {
    return this.getItem(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
  },

  saveProducts(products) {
    return this.setItem(STORAGE_KEYS.PRODUCTS, products);
  },

  getProduct(id) {
    return this.getProducts().find(p => p.id === id);
  },

  addProduct(newProduct) {
    const list = this.getProducts();
    // Validate uniqueness of ID
    if (!newProduct.id) {
      newProduct.id = "jp-" + Math.floor(100 + Math.random() * 900);
    }
    const idx = list.findIndex(p => p.id === newProduct.id);
    if (idx >= 0) {
      newProduct.id = newProduct.id + "-new";
    }
    list.unshift(newProduct);
    this.saveProducts(list);
    return newProduct;
  },

  updateProduct(id, updatedFields) {
    const list = this.getProducts();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return false;
    list[idx] = { ...list[idx], ...updatedFields };
    this.saveProducts(list);
    return list[idx];
  },

  deleteProduct(id) {
    const list = this.getProducts();
    const filtered = list.filter(p => p.id !== id);
    this.saveProducts(filtered);
    return filtered.length !== list.length;
  },

  // PROMOTIONS CRUD
  getPromotions() {
    return this.getItem(STORAGE_KEYS.PROMOTIONS, DEFAULT_PROMOTIONS);
  },

  savePromotions(promotions) {
    return this.setItem(STORAGE_KEYS.PROMOTIONS, promotions);
  },

  // COUPONS CRUD
  getCoupons() {
    return this.getItem(STORAGE_KEYS.COUPONS, DEFAULT_COUPONS);
  },

  saveCoupons(coupons) {
    return this.setItem(STORAGE_KEYS.COUPONS, coupons);
  },

  addCoupon(coupon) {
    const coupons = this.getCoupons();
    coupons[coupon.code.toUpperCase()] = { ...coupon, code: coupon.code.toUpperCase() };
    this.saveCoupons(coupons);
    return coupons;
  },

  deleteCoupon(code) {
    const coupons = this.getCoupons();
    delete coupons[code.toUpperCase()];
    this.saveCoupons(coupons);
    return coupons;
  },

  // ORDERS CRUD
  getOrders() {
    return this.getItem(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
  },

  saveOrders(orders) {
    return this.setItem(STORAGE_KEYS.ORDERS, orders);
  },

  updateOrderStatus(orderId, newStatus) {
    const orders = this.getOrders();
    const ord = orders.find(o => o.orderId === orderId);
    if (ord) {
      ord.status = newStatus;
      this.saveOrders(orders);
      return ord;
    }
    return null;
  },

  deleteOrder(orderId) {
    const orders = this.getOrders();
    const filtered = orders.filter(o => o.orderId !== orderId);
    this.saveOrders(filtered);
    return filtered;
  },

  // SETTINGS CRUD
  getSettings() {
    return this.getItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  },

  saveSettings(settings) {
    return this.setItem(STORAGE_KEYS.SETTINGS, settings);
  },

  // BACKUP & RESET
  exportBackupJSON() {
    const data = {
      exportedAt: new Date().toISOString(),
      store: "NAKHRA JAIPUR",
      products: this.getProducts(),
      promotions: this.getPromotions(),
      coupons: this.getCoupons(),
      orders: this.getOrders(),
      settings: this.getSettings()
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nakhra-jaipur-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importBackupJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data.products && Array.isArray(data.products)) {
        this.saveProducts(data.products);
      }
      if (data.promotions) {
        this.savePromotions(data.promotions);
      }
      if (data.coupons) {
        this.saveCoupons(data.coupons);
      }
      if (data.orders && Array.isArray(data.orders)) {
        this.saveOrders(data.orders);
      }
      if (data.settings) {
        this.saveSettings(data.settings);
      }
      return true;
    } catch (e) {
      console.error("Failed to parse backup JSON:", e);
      return false;
    }
  },

  resetToDefaults() {
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.PROMOTIONS);
    localStorage.removeItem(STORAGE_KEYS.COUPONS);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    this.initDefaults();
    this.broadcast('ALL', 'RESET');
  }
};

// Auto-initialize defaults on load
AdminDataBridge.initDefaults();

window.AdminDataBridge = AdminDataBridge;
window.STORAGE_KEYS = STORAGE_KEYS;
