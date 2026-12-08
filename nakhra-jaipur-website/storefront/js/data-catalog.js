/**
 * MODULE 1: Product Catalog & Coupons Data (js/data-catalog.js)
 * Synchronized with the Admin Panel via localStorage (STORAGE_KEYS).
 */

const STORAGE_KEYS = {
  PRODUCTS: 'NAKHRA_PRODUCTS',
  PROMOTIONS: 'NAKHRA_PROMOTIONS',
  COUPONS: 'NAKHRA_COUPONS',
  ORDERS: 'NAKHRA_ORDERS',
  SETTINGS: 'NAKHRA_SETTINGS'
};

// Complete Jaipur Ethnic Wear Product Catalog (Default Seed)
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

    const SIZE_MEASUREMENTS = {
      "King (108x108 in)": "Bed Sheet: 108 x 108 in (274 x 274 cm) | Pillow: 18 x 28 in (45 x 71 cm)",
      "Queen (90x100 in)": "Bed Sheet: 90 x 100 in (228 x 254 cm) | Pillow: 18 x 28 in (45 x 71 cm)",
      "Single (60x90 in)": "Bed Sheet: 60 x 90 in (152 x 228 cm) | Pillow: 18 x 28 in (45 x 71 cm)",
      "XS": "Bust/Chest: 34 in | Waist: 30 in | Length: 45 in",
      "S": "Bust/Chest: 36 in | Waist: 32 in | Length: 46 in",
      "M": "Bust/Chest: 38 in | Waist: 34 in | Length: 46 in",
      "L": "Bust/Chest: 40 in | Waist: 36 in | Length: 47 in",
      "XL": "Bust/Chest: 42 in | Waist: 38 in | Length: 47 in",
      "XXL": "Bust/Chest: 44 in | Waist: 40 in | Length: 48 in",
      "Free Size": "Saree Length: 5.5 Meters + 0.8 Meter Unstitched Blouse Piece"
    };

    const DEFAULT_COUPONS = {
      "JAIPUR20": { code: "JAIPUR20", type: "percent", value: 20, minOrder: 1200, desc: "20% OFF on orders above ₹1,200", active: true },
      "MEESHODEAL": { code: "MEESHODEAL", type: "flat", value: 250, minOrder: 1500, desc: "Flat ₹250 OFF on orders above ₹1,500", active: true },
      "FIRSTBUY": { code: "FIRSTBUY", type: "flat", value: 150, minOrder: 699, desc: "Flat ₹150 OFF on your first Jaipur order", active: true },
      "ROYAL500": { code: "ROYAL500", type: "flat", value: 500, minOrder: 2999, desc: "Flat ₹500 OFF on Royal Lehengas & Sarees", active: true }
    };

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
      heroDisplayMode: "banner",
      heroEnabled: true,
      heroBgStart: "#fff0f3",
      heroBgEnd: "#fdf2f8",
      heroTextColor: "#111827",
      heroAccentColor: "#ff3f6c",
      heroAlignment: "left",
      heroCtaEnabled: false,
      heroCtaText: "Shop Collection →",
      heroCtaTarget: "SCROLL_CATALOG",
      heroImageUrl: "",
      heroImageOpacity: 20,
      heroVideoId: "",
      heroVideoUrl: "",
      heroVideoFilename: "",
      heroVideoSizeBytes: 0,
      heroVideoBannerWidth: "boxed",
      heroVideoBannerHeight: "auto",
      heroVideoFit: "contain",
      heroVideoAutoplay: true,
      heroVideoMuted: true,
      heroVideoControls: true,
      heroVideoOverlayTitle: "",
      heroVideoOverlayCtaText: "",
      heroVideoOverlayCtaTarget: "SCROLL_CATALOG",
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

    function loadStoredCatalog(key, fallback) {
      try {
        const val = localStorage.getItem(key);
        if (val) {
          return JSON.parse(val);
        }
        localStorage.setItem(key, JSON.stringify(fallback));
      } catch (e) {
        console.warn(`Storage access error for ${key}:`, e);
      }
      return fallback;
    }

    // Active live data in global scope
    var PRODUCTS = loadStoredCatalog(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    var COUPONS = loadStoredCatalog(STORAGE_KEYS.COUPONS, DEFAULT_COUPONS);
    var PROMOTIONS = loadStoredCatalog(STORAGE_KEYS.PROMOTIONS, DEFAULT_PROMOTIONS);

function getProductSizeStockMap(p) {
  if (!p) return {};
  const sizes = Array.isArray(p.sizes) ? p.sizes.map(s => String(s).trim()).filter(Boolean) : [];
  if (sizes.length === 0) return {};
  const raw = (p.sizeStock && typeof p.sizeStock === 'object')
    ? p.sizeStock
    : ((p.size_stock && typeof p.size_stock === 'object') ? p.size_stock : null);
  const out = {};
  if (raw && sizes.some(sz => raw[sz] !== undefined && raw[sz] !== null && raw[sz] !== '')) {
    sizes.forEach(sz => {
      out[sz] = (raw[sz] !== undefined && raw[sz] !== null && raw[sz] !== '') ? Math.max(0, Math.floor(Number(raw[sz]))) : 0;
    });
    return out;
  }
  const fallbackTotal = (p.stock !== undefined && p.stock !== null && !Number.isNaN(Number(p.stock)))
    ? Math.max(0, Math.floor(Number(p.stock)))
    : 10;
  const base = Math.floor(fallbackTotal / sizes.length);
  const rem = fallbackTotal % sizes.length;
  sizes.forEach((sz, idx) => {
    out[sz] = base + (idx < rem ? 1 : 0);
  });
  return out;
}

function getProductTotalStock(p) {
  if (!p || !Array.isArray(p.sizes) || p.sizes.length === 0) return 0;
  const map = getProductSizeStockMap(p);
  return Object.values(map).reduce((sum, q) => sum + Math.max(0, Math.floor(Number(q || 0))), 0);
}

    function reloadCatalogDataFromStorage() {
      try {
        const p = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
        if (p) {
          PRODUCTS.length = 0;
          PRODUCTS.push(...JSON.parse(p).map(item => {
            const sizeStock = getProductSizeStockMap(item);
            const sizes = Array.isArray(item?.sizes) ? item.sizes : [];
            const stock = sizes.length === 0 ? 0 : Object.values(sizeStock).reduce((a, b) => a + Number(b || 0), 0);
            return { ...item, sizeStock, stock };
          }));
        }
        const c = localStorage.getItem(STORAGE_KEYS.COUPONS);
        if (c) {
          Object.keys(COUPONS).forEach(k => delete COUPONS[k]);
          Object.assign(COUPONS, JSON.parse(c));
        }
        const pr = localStorage.getItem(STORAGE_KEYS.PROMOTIONS);
        if (pr) {
          Object.assign(PROMOTIONS, JSON.parse(pr));
        }
      } catch (e) {
        console.error("Failed to reload data from storage", e);
      }
    }

function getAdminApiBase() {
  if (window.NAKHRA_API_BASE) return window.NAKHRA_API_BASE;
  const { protocol, hostname, origin, pathname } = window.location;
  if (hostname === 'localhost' || hostname === '127.0.0.1' || protocol === 'file:') {
    if (pathname.includes('/nakhra-jaipur-website/')) {
      return `${origin}${pathname.replace(/\/nakhra-jaipur-website\/.*$/, '/nakhra-jaipur-admin/api')}`;
    }
    return 'http://localhost/nakhrajaipur/nakhra-jaipur-admin/api';
  }
  return 'https://admin.nakhrajaipur.in/api';
}

async function loadProductsFromAdminApi() {
  try {
    const response = await fetch(`${getAdminApiBase()}/products`, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) return false;
    const payload = await response.json();
    const rows = Array.isArray(payload) ? payload : (payload.data || payload.products || []);
    if (!Array.isArray(rows)) return false;

    const normalized = rows
      .filter((p) => p.is_active === undefined || p.is_active === null || Number(p.is_active) === 1 || p.is_active === true)
      .map((p) => {
        const sizes = typeof p.sizes === 'string' ? JSON.parse(p.sizes || '[]') : (p.sizes || []);
        const rawSizeStock = typeof p.size_stock === 'string' ? JSON.parse(p.size_stock || '{}') : (p.sizeStock || p.size_stock || null);
        const normalizedBase = { ...p, sizes, sizeStock: rawSizeStock };
        const sizeStock = getProductSizeStockMap(normalizedBase);
        const stock = sizes.length === 0 ? 0 : Object.values(sizeStock).reduce((a, b) => a + Number(b || 0), 0);
        return {
          ...p,
          sizes,
          sizeStock,
          stock,
          isFeatured: p.isFeatured === true || p.isFeatured === 1 || p.isFeatured === '1' || p.is_featured === true || p.is_featured === 1 || p.is_featured === '1',
          shortTitle: p.shortTitle || p.short_title || p.title,
          discountPct: Number(p.discountPct ?? p.discount_pct ?? 0),
          upiPrice: Number(p.upiPrice ?? p.upi_price ?? p.price),
          ratingCount: Number(p.ratingCount ?? p.rating_count ?? 0),
          colors: typeof p.colors === 'string' ? JSON.parse(p.colors || '[]') : (p.colors || []),
          seller: typeof p.seller === 'string' ? JSON.parse(p.seller || '{}') : (p.seller || {}),
          specs: typeof p.specs === 'string' ? JSON.parse(p.specs || '{}') : (p.specs || {}),
          fitMetrics: typeof p.fit_metrics === 'string' ? JSON.parse(p.fit_metrics || '{}') : (p.fitMetrics || p.fit_metrics || {}),
          reviews: typeof p.reviews === 'string' ? JSON.parse(p.reviews || '[]') : (p.reviews || [])
        };
      });

    // Replace local product list with authoritative database catalog so deleted items disappear
    PRODUCTS.length = 0;
    PRODUCTS.push(...normalized);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(PRODUCTS));
    return true;
  } catch (error) {
    console.warn('Central product catalog unavailable; using local catalog.', error);
    return false;
  }
}

const STORE_SETTINGS = {
  departmentVisibility: { women: true, men: true, home: true }
};

async function loadStoreSettingsFromAdminApi() {
  try {
    const response = await fetch(`${getAdminApiBase()}/settings`, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) return false;
    const settings = await response.json();
    Object.assign(STORE_SETTINGS, settings || {});
    if (!STORE_SETTINGS.departmentVisibility) {
      STORE_SETTINGS.departmentVisibility = { women: true, men: true, home: true };
    }
    return true;
  } catch (error) {
    console.warn('Central store settings unavailable; using defaults.', error);
    return false;
  }
}

async function loadPromotionsFromAdminApi() {
  try {
    const response = await fetch(`${getAdminApiBase()}/promotions`, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) return false;
    const payload = await response.json();

    if (payload.banners) {
      Object.keys(PROMOTIONS).forEach((key) => delete PROMOTIONS[key]);
      Object.assign(PROMOTIONS, payload.banners);
    }

    if (Array.isArray(payload.coupons)) {
      Object.keys(COUPONS).forEach((key) => delete COUPONS[key]);
      payload.coupons.forEach((coupon) => {
        const code = String(coupon.code || '').toUpperCase();
        const isActive = coupon.active === undefined || coupon.active === null ? true : (coupon.active === true || Number(coupon.active) === 1);
        if (!code || !isActive) return;
        const type = coupon.type === 'percent' ? 'percent' : 'flat';
        const value = Number(coupon.value || 0);
        const minOrder = Number(coupon.min_order || 0);
        const rawDesc = String(coupon.description || '').trim();
        const desc = rawDesc || (type === 'percent'
          ? `${value}% OFF on orders above ₹${minOrder.toLocaleString('en-IN')}`
          : `Flat ₹${value} OFF on orders above ₹${minOrder.toLocaleString('en-IN')}`);
        COUPONS[code] = {
          code,
          type,
          value,
          minOrder,
          desc,
          active: true
        };
      });
    }

    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(COUPONS));
    localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(PROMOTIONS));
    return true;
  } catch (error) {
    console.warn('Central promotions unavailable; using local promotions.', error);
    return false;
  }
}

window.CatalogDataModule = { PRODUCTS, SIZE_MEASUREMENTS, COUPONS, PROMOTIONS, STORE_SETTINGS, getProductSizeStockMap, getProductTotalStock, reloadCatalogDataFromStorage, loadProductsFromAdminApi, loadStoreSettingsFromAdminApi, loadPromotionsFromAdminApi, STORAGE_KEYS };
