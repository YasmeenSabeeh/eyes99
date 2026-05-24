// eye99 - Mock Database

export const products = [
  {
    id: "g1",
    name: "Aero Round Titanium",
    brand: "Titan Premium",
    type: "eyeglasses",
    shape: "Round",
    frameType: "Rimless",
    material: "Titanium",
    color: "Gold",
    hexColor: "#d4af37",
    lensColor: "rgba(255, 255, 255, 0.05)",
    lensOpacity: 0.1,
    price: 129,
    rating: 4.9,
    reviewsCount: 142,
    badge: "Best Seller",
    description: "Ultra-lightweight rimless glasses crafted from aerospace-grade Japanese titanium. Offers unparalleled comfort and a minimalist aesthetic.",
    svgTemplate: `
      <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Rimless Lens -->
        <circle cx="50" cy="30" r="22" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2,2" />
        <circle cx="50" cy="30" r="22" fill="lensColor" opacity="lensOpacity" />
        <circle cx="50" cy="30" r="21" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1" />
        
        <!-- Right Rimless Lens -->
        <circle cx="150" cy="30" r="22" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2,2" />
        <circle cx="150" cy="30" r="22" fill="lensColor" opacity="lensOpacity" />
        <circle cx="150" cy="30" r="21" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1" />
        
        <!-- Metal Bridge -->
        <path d="M72 30 Q100 20 128 30" stroke="currentColor" stroke-width="2" fill="none" />
        
        <!-- Metal Mounts and Temples -->
        <path d="M28 30 Q15 30 5 22" stroke="currentColor" stroke-width="2" fill="none" />
        <path d="M172 30 Q185 30 195 22" stroke="currentColor" stroke-width="2" fill="none" />
        
        <!-- Connection screws -->
        <circle cx="28" cy="30" r="1.2" fill="#94a3b8" />
        <circle cx="72" cy="30" r="1.2" fill="#94a3b8" />
        <circle cx="128" cy="30" r="1.2" fill="#94a3b8" />
        <circle cx="172" cy="30" r="1.2" fill="#94a3b8" />
      </svg>
    `
  },
  {
    id: "g2",
    name: "Classic Acetate Square",
    brand: "Urban Fit",
    type: "eyeglasses",
    shape: "Rectangle",
    frameType: "Full-Rim",
    material: "Acetate",
    color: "Black",
    hexColor: "#1e293b",
    lensColor: "rgba(255, 255, 255, 0.05)",
    lensOpacity: 0.1,
    price: 89,
    rating: 4.6,
    reviewsCount: 98,
    badge: "Popular",
    description: "Bold full-rim glasses designed with premium Italian acetate. Built with high-durability 5-barrel hinges for everyday comfort and structure.",
    svgTemplate: `
      <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Frame -->
        <rect x="25" y="13" width="48" height="34" rx="8" stroke="currentColor" stroke-width="4.5" fill="none" />
        <rect x="27.2" y="15.2" width="43.6" height="29.6" rx="6" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Right Frame -->
        <rect x="127" y="13" width="48" height="34" rx="8" stroke="currentColor" stroke-width="4.5" fill="none" />
        <rect x="129.2" y="15.2" width="43.6" height="29.6" rx="6" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Thick Acetate Bridge -->
        <path d="M73 24 Q100 21 127 24" stroke="currentColor" stroke-width="5" fill="none" />
        
        <!-- Temples -->
        <path d="M25 21 L5 17" stroke="currentColor" stroke-width="4" />
        <path d="M175 21 L195 17" stroke="currentColor" stroke-width="4" />
        
        <!-- Corner details -->
        <circle cx="29" cy="18" r="1" fill="#e2e8f0" />
        <circle cx="171" cy="18" r="1" fill="#e2e8f0" />
      </svg>
    `
  },
  {
    id: "g3",
    name: "Aviator Legend",
    brand: "Horizon",
    type: "sunglasses",
    shape: "Aviator",
    frameType: "Full-Rim",
    material: "Metal",
    color: "Gold",
    hexColor: "#c5a85c",
    lensColor: "#224229", // dark green
    lensOpacity: 0.85,
    price: 149,
    rating: 4.9,
    reviewsCount: 312,
    badge: "Trending",
    description: "The timeless aviator silhouette with thin, double-bridged gold alloy metal framing and polarized bottle-green lenses for maximum UV protection.",
    svgTemplate: `
      <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Frame -->
        <path d="M 28 20 C 28 14, 72 14, 72 20 C 72 32, 65 48, 48 48 C 32 48, 28 35, 28 20 Z" stroke="currentColor" stroke-width="2.5" fill="none" />
        <path d="M 29.5 21 C 29.5 15.5, 70.5 15.5, 70.5 21 C 70.5 31.5, 63.8 46.5, 48 46.5 C 33.2 46.5, 29.5 34.5, 29.5 21 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Right Frame -->
        <path d="M 172 20 C 172 14, 128 14, 128 20 C 128 32, 135 48, 152 48 C 168 48, 172 35, 172 20 Z" stroke="currentColor" stroke-width="2.5" fill="none" />
        <path d="M 170.5 21 C 170.5 15.5, 129.5 15.5, 129.5 21 C 129.5 31.5, 136.2 46.5, 152 46.5 C 166.8 46.5, 170.5 34.5, 170.5 21 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Double Bridge -->
        <path d="M 72 23 L 128 23" stroke="currentColor" stroke-width="2.5" />
        <path d="M 74 16 L 126 16" stroke="currentColor" stroke-width="1.8" />
        
        <!-- Temples -->
        <path d="M 28 21 L 5 17" stroke="currentColor" stroke-width="2.2" />
        <path d="M 172 21 L 195 17" stroke="currentColor" stroke-width="2.2" />
      </svg>
    `
  },
  {
    id: "g4",
    name: "Wayfarer Bold",
    brand: "Urban Fit",
    type: "eyeglasses",
    shape: "Wayfarer",
    frameType: "Full-Rim",
    material: "TR90",
    color: "Tortoise",
    hexColor: "#7c2d12", // reddish brown tortoise
    lensColor: "rgba(255, 255, 255, 0.05)",
    lensOpacity: 0.1,
    price: 95,
    rating: 4.7,
    reviewsCount: 74,
    badge: "New",
    description: "Classic wayfarer profile made of lightweight and flexible TR90 material. Finished in a gorgeous rich amber tortoise-shell pattern.",
    svgTemplate: `
      <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Frame -->
        <path d="M 22 13 L 74 15.5 C 74 15.5, 71.5 45.5, 48 45.5 C 26.5 45.5, 22 35.5, 22 13 Z" stroke="currentColor" stroke-width="4.8" stroke-linejoin="round" fill="none" />
        <path d="M 24.5 15.5 L 71.5 17.8 C 71.5 17.8, 69.2 43, 48 43 C 28.8 43, 24.5 33.5, 24.5 15.5 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Right Frame -->
        <path d="M 178 13 L 126 15.5 C 126 15.5, 128.5 45.5, 152 45.5 C 173.5 45.5, 178 35.5, 178 13 Z" stroke="currentColor" stroke-width="4.8" stroke-linejoin="round" fill="none" />
        <path d="M 175.5 15.5 L 128.5 17.8 C 128.5 17.8, 130.8 43, 152 43 C 171.2 43, 175.5 33.5, 175.5 15.5 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Wayfarer Bridge -->
        <path d="M 73 19 C 84 14, 116 14, 127 19" stroke="currentColor" stroke-width="4.8" fill="none" stroke-linejoin="round" />
        
        <!-- Temples -->
        <path d="M 22 18 L 5 15" stroke="currentColor" stroke-width="4" />
        <path d="M 178 18 L 195 15" stroke="currentColor" stroke-width="4" />
        
        <!-- Silver Studs -->
        <ellipse cx="27" cy="18" rx="2" ry="1" fill="#e2e8f0" transform="rotate(-15, 27, 18)" />
        <ellipse cx="173" cy="18" rx="2" ry="1" fill="#e2e8f0" transform="rotate(15, 173, 18)" />
      </svg>
    `
  },
  {
    id: "g5",
    name: "Crystal Rose Cat-Eye",
    brand: "La Mode",
    type: "eyeglasses",
    shape: "Cat-Eye",
    frameType: "Full-Rim",
    material: "Acetate",
    color: "Clear",
    hexColor: "#fda4af", // rose gold/clear rose tint
    lensColor: "rgba(255, 255, 255, 0.05)",
    lensOpacity: 0.1,
    price: 119,
    rating: 4.8,
    reviewsCount: 65,
    badge: "Trending",
    description: "Glamorous and lightweight cat-eye glasses constructed from translucent rose acetate. Accents facial cheekbones with a subtle upward flare.",
    svgTemplate: `
      <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Frame -->
        <path d="M 15 11 C 30 14, 72 17, 72 24 C 72 36, 60 47, 43 47 C 26 47, 15 31, 15 11 Z" stroke="currentColor" stroke-width="4" stroke-linejoin="round" fill="none" />
        <path d="M 17.5 13.5 C 31 16, 69.5 19, 69.5 24 C 69.5 33.5, 58.5 44.5, 43 44.5 C 27.5 44.5, 17.5 29.5, 17.5 13.5 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Right Frame -->
        <path d="M 185 11 C 170 14, 128 17, 128 24 C 128 36, 140 47, 157 47 C 174 47, 185 31, 185 11 Z" stroke="currentColor" stroke-width="4" stroke-linejoin="round" fill="none" />
        <path d="M 182.5 13.5 C 169 16, 130.5 19, 130.5 24 C 130.5 33.5, 141.5 44.5, 157 44.5 C 172.5 44.5, 182.5 29.5, 182.5 13.5 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Elegant Bridge -->
        <path d="M 72 26 Q 100 21 128 26" stroke="currentColor" stroke-width="3.5" fill="none" />
        
        <!-- Sleek Temples -->
        <path d="M 15 15 L 5 13" stroke="currentColor" stroke-width="3" />
        <path d="M 185 15 L 195 13" stroke="currentColor" stroke-width="3" />
      </svg>
    `
  },
  {
    id: "g6",
    name: "Polarized Active Wayfarer",
    brand: "Horizon",
    type: "sunglasses",
    shape: "Wayfarer",
    frameType: "Full-Rim",
    material: "TR90",
    color: "Black",
    hexColor: "#0f172a",
    lensColor: "#2563eb", // blue mirror
    lensOpacity: 0.9,
    price: 109,
    rating: 4.5,
    reviewsCount: 180,
    badge: "Polarized",
    description: "High-performance wrap-around wayfarer sunglasses with polarized mirror-blue lenses. Features rubber grip nosepads to withstand high-intensity sports.",
    svgTemplate: `
      <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Frame -->
        <path d="M 20 12 L 75 15 C 75 15, 72 46, 48 46 C 25 46, 20 35, 20 12 Z" stroke="currentColor" stroke-width="5" stroke-linejoin="round" fill="none" />
        <path d="M 22.5 14.5 L 72.5 17.2 C 72.5 17.2, 69.8 43.5, 48 43.5 C 27.2 43.5, 22.5 33, 22.5 14.5 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Right Frame -->
        <path d="M 180 12 L 125 15 C 125 15, 128 46, 152 46 C 175 46, 180 35, 180 12 Z" stroke="currentColor" stroke-width="5" stroke-linejoin="round" fill="none" />
        <path d="M 177.5 14.5 L 127.5 17.2 C 127.5 17.2, 130.2 43.5, 152 43.5 C 172.8 43.5, 177.5 33, 177.5 14.5 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Center bridge -->
        <path d="M 74 19 C 85 14.5, 115 14.5, 126 19" stroke="currentColor" stroke-width="5" fill="none" stroke-linejoin="round" />
        
        <!-- Temples -->
        <path d="M 20 17 L 5 14" stroke="currentColor" stroke-width="4.5" />
        <path d="M 180 17 L 195 14" stroke="currentColor" stroke-width="4.5" />
      </svg>
    `
  },
  {
    id: "g7",
    name: "Retro Metallic Round",
    brand: "La Mode",
    type: "sunglasses",
    shape: "Round",
    frameType: "Full-Rim",
    material: "Stainless Steel",
    color: "Gold",
    hexColor: "#b45309",
    lensColor: "#78350f", // dark bronze
    lensOpacity: 0.8,
    price: 99,
    rating: 4.7,
    reviewsCount: 112,
    badge: "",
    description: "Classic vintage round wireframe sunglasses featuring 70s-inspired bronze-tinted lenses. A lightweight wire structure with custom filigree patterns.",
    svgTemplate: `
      <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Frame -->
        <circle cx="50" cy="30" r="21" stroke="currentColor" stroke-width="2.5" />
        <circle cx="50" cy="30" r="19.5" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Right Frame -->
        <circle cx="150" cy="30" r="21" stroke="currentColor" stroke-width="2.5" />
        <circle cx="150" cy="30" r="19.5" fill="lensColor" opacity="lensOpacity" />
        
        <!-- High Bridge -->
        <path d="M71 30 Q100 20 129 30" stroke="currentColor" stroke-width="2.5" fill="none" />
        
        <!-- Temples -->
        <path d="M29 30 Q15 30 5 21" stroke="currentColor" stroke-width="2" fill="none" />
        <path d="M171 30 Q185 30 195 21" stroke="currentColor" stroke-width="2" fill="none" />
      </svg>
    `
  },
  {
    id: "g8",
    name: "Heritage Browline (Clubmaster)",
    brand: "La Mode",
    type: "eyeglasses",
    shape: "Clubmaster",
    frameType: "Half-Rim",
    material: "Acetate/Metal",
    color: "Black",
    hexColor: "#334155",
    lensColor: "rgba(255, 255, 255, 0.05)",
    lensOpacity: 0.1,
    price: 115,
    rating: 4.8,
    reviewsCount: 153,
    badge: "Retro Classic",
    description: "Intellectual retro semi-rimless frames featuring a heavy black acetate browline matched with a gold stainless steel lower rim and nose bridge.",
    svgTemplate: `
      <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Acetate Brow (Thick) -->
        <path d="M 23 14 C 23 14, 52 13, 73 17 L 73 24 C 55 21, 23 20, 23 20 Z" fill="currentColor" />
        <!-- Left Metal Lower Rim -->
        <path d="M 23 20 C 23 20, 23 44, 48 44 C 73 44, 73 24, 73 24" stroke="#d4af37" stroke-width="2.2" fill="none" />
        <path d="M 24.5 20.5 C 24.5 20.5, 24.5 42, 48 42 C 71.5 42, 71.5 24, 71.5 24 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Right Acetate Brow (Thick) -->
        <path d="M 177 14 C 177 14, 148 13, 127 17 L 127 24 C 145 21, 177 20, 177 20 Z" fill="currentColor" />
        <!-- Right Metal Lower Rim -->
        <path d="M 177 20 C 177 20, 177 44, 152 44 C 127 44, 127 24, 127 24" stroke="#d4af37" stroke-width="2.2" fill="none" />
        <path d="M 175.5 20.5 C 175.5 20.5, 175.5 42, 152 42 C 128.5 42, 128.5 24, 128.5 24 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Metal Bridge (Gold) -->
        <path d="M 73 21 Q 100 17 127 21" stroke="#d4af37" stroke-width="2.5" fill="none" />
        
        <!-- Temples -->
        <path d="M 23 18 L 5 15" stroke="currentColor" stroke-width="3.5" />
        <path d="M 177 18 L 195 15" stroke="currentColor" stroke-width="3.5" />
        
        <!-- Stud details -->
        <circle cx="28" cy="17" r="1" fill="#e2e8f0" />
        <circle cx="172" cy="17" r="1" fill="#e2e8f0" />
      </svg>
    `
  },
  {
    id: "g9",
    name: "Minimalist Wireframe",
    brand: "Titan Premium",
    type: "eyeglasses",
    shape: "Round",
    frameType: "Half-Rim",
    material: "Stainless Steel",
    color: "Blue",
    hexColor: "#1e3a8a",
    lensColor: "rgba(255, 255, 255, 0.05)",
    lensOpacity: 0.1,
    price: 79,
    rating: 4.4,
    reviewsCount: 39,
    badge: "Great Value",
    description: "Extremely slim and modern steel frames with a half-rim structure. Featuring a deep ocean blue coloring for a smart, modern pop of character.",
    svgTemplate: `
      <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Frame (Half rim top) -->
        <path d="M 27 30 C 27 18, 73 18, 73 30" stroke="currentColor" stroke-width="2.2" fill="none" />
        <!-- Bottom Nylon thread (Simulated rimless bottom) -->
        <path d="M 27 30 C 27 42, 73 42, 73 30" stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="2,2" fill="none" />
        <path d="M 28 30 C 28 19, 72 19, 72 30 C 72 41, 28 41, 28 30 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Right Frame (Half rim top) -->
        <path d="M 127 30 C 127 18, 173 18, 173 30" stroke="currentColor" stroke-width="2.2" fill="none" />
        <!-- Bottom Nylon thread -->
        <path d="M 127 30 C 127 42, 173 42, 173 30" stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="2,2" fill="none" />
        <path d="M 128 30 C 128 19, 172 19, 172 30 C 172 41, 128 41, 128 30 Z" fill="lensColor" opacity="lensOpacity" />
        
        <!-- Bridge -->
        <path d="M 73 29 Q 100 23 127 29" stroke="currentColor" stroke-width="2" fill="none" />
        
        <!-- Temples -->
        <path d="M 27 30 Q 15 30 5 21" stroke="currentColor" stroke-width="1.8" fill="none" />
        <path d="M 173 30 Q 185 30 195 21" stroke="currentColor" stroke-width="1.8" fill="none" />
      </svg>
    `
  }
];

export const lensTypes = [
  {
    id: "lt-zero",
    name: "Zero Power (Blue-Light Filter)",
    description: "Highly recommended for screen use. No vision correction. Blue light blocking and anti-reflective coatings included.",
    extraPrice: 0
  },
  {
    id: "lt-single",
    name: "Single Vision (Distance / Reading)",
    description: "For correcting distance or near vision problems. Standard prescription lenses.",
    extraPrice: 20
  },
  {
    id: "lt-bifocal",
    name: "Bifocal / Progressive (Multi-focal)",
    description: "For correcting both distance and near vision in a single lens without any visible lines.",
    extraPrice: 50
  },
  {
    id: "lt-frameonly",
    name: "Frame Only",
    description: "Purchase only the frame with dummy clear lenses. Perfect if you prefer to get lenses fitted locally.",
    extraPrice: -10
  }
];

export const lensPackages = [
  {
    id: "lp-essential",
    name: "Essential Protection",
    index: "1.56 Index",
    price: 19,
    features: [
      "Anti-Glare Coating",
      "Scratch Resistant",
      "Standard Thickness",
      "100% UV Protection"
    ]
  },
  {
    id: "lp-premium",
    name: "Premium Thin & Light",
    index: "1.60 Index",
    price: 39,
    features: [
      "Super Thin (20% thinner than standard)",
      "Premium Anti-Reflective",
      "Dust and Water Repellent",
      "Advanced Blue-Light Shielding",
      "1-Year Scratch Warranty"
    ]
  },
  {
    id: "lp-royal",
    name: "Royal Ultra-Thin",
    index: "1.67 Index",
    price: 69,
    features: [
      "Ultra-Thin (35% thinner than standard)",
      "Super-Hydrophobic Easy-Clean Coating",
      "Maximized Impact Resistance",
      "Ultimate Anti-Static (Repels dust)",
      "Extended 1.5-Year Warranty"
    ]
  }
];
