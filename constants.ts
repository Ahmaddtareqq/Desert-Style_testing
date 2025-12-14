import { Product, Review, User, Order } from './types';

const COLORS = ['Beige', 'Terracotta', 'Black', 'White', 'Olive', 'Sand', 'Rust', 'Cream'];
const MATERIALS = ['Linen', 'Cotton', 'Silk', 'Leather', 'Wool', 'Denim', 'Rayon'];

export const MAIN_PRODUCT: Product = {
  id: 'p1',
  title: 'The Dune Linen Tunic',
  price: 129.00,
  category: 'Tops',
  description: 'Crafted from 100% organic linen, the Dune Tunic is breathable, lightweight, and designed for the modern nomad. Its relaxed silhouette allows for effortless movement, while the earthy terracotta tone captures the warmth of the desert sun. Perfect for layering or wearing solo in warmer climates.',
  details: [
    '100% Organic Linen',
    'Relaxed, oversized fit',
    'Natural dye process',
    'Machine wash cold, air dry'
  ],
  image: 'https://picsum.photos/seed/fashion12/800/1000',
  images: [
    'https://picsum.photos/seed/fashion12/800/1000',
    'https://picsum.photos/seed/fashion13/800/1000', 
    'https://picsum.photos/seed/fashion14/800/1000',
    'https://picsum.photos/seed/fashion15/800/1000'
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  stock: 45,
  color: 'Terracotta',
  material: 'Linen'
};

export const RELATED_PRODUCTS: Product[] = [
  {
    id: 'p2',
    title: 'Sahara Wide-Leg Trousers',
    price: 145.00,
    category: 'Bottoms',
    description: 'Flowing linen trousers in a deep sand beige.',
    details: [],
    image: 'https://picsum.photos/seed/fashion24/600/800',
    images: ['https://picsum.photos/seed/fashion24/600/800'],
    sizes: ['S', 'M', 'L'],
    stock: 20,
    color: 'Sand',
    material: 'Linen'
  },
  {
    id: 'p3',
    title: 'Oasis Woven Sandals',
    price: 89.00,
    category: 'Footwear',
    description: 'Hand-woven leather sandals for everyday comfort.',
    details: [],
    image: 'https://picsum.photos/seed/fashion35/600/800',
    images: ['https://picsum.photos/seed/fashion35/600/800'],
    sizes: ['36', '37', '38', '39', '40'],
    stock: 15,
    color: 'Brown',
    material: 'Leather'
  },
  {
    id: 'p4',
    title: 'Canyon Clay Scarf',
    price: 45.00,
    category: 'Accessories',
    description: 'A lightweight cotton scarf in muted earth tones.',
    details: [],
    image: 'https://picsum.photos/seed/fashion41/600/800',
    images: ['https://picsum.photos/seed/fashion41/600/800'],
    sizes: ['One Size'],
    stock: 100,
    color: 'Rust',
    material: 'Cotton'
  },
  {
    id: 'p5',
    title: 'Mirage Silk Blouse',
    price: 180.00,
    category: 'Tops',
    description: 'Elegant silk blouse with a shimmering finish.',
    details: [],
    image: 'https://picsum.photos/seed/fashion5/600/800',
    images: ['https://picsum.photos/seed/fashion5/600/800'],
    sizes: ['S', 'M', 'L'],
    stock: 8,
    color: 'Cream',
    material: 'Silk'
  }
];

// Generate 30 New Arrival products
export const NEW_ARRIVALS: Product[] = Array.from({ length: 30 }).map((_, i) => {
  const categories = ['Tops', 'Bottoms', 'Outerwear', 'Accessories', 'Footwear'];
  const titles = [
    'Nomad Cotton Shirt', 'Desert Breeze Tee', 'Sandstone Cargo Pant', 'Dune Runner Sandals', 
    'Terra Hat', 'Cactus Flower Dress', 'Arid Landscape Jacket', 'Oasis Swimsuit', 
    'Clay Bead Necklace', 'Sun Bleached Denim', 'Sirocco Windbreaker', 'Palm Shadow Skirt'
  ];
  const basePrice = 40 + (i * 7) % 150;
  const img = `https://picsum.photos/seed/desert_style_${i + 100}/600/800`;
  
  return {
    id: `na-${i}`,
    title: `${titles[i % titles.length]} ${String.fromCharCode(65 + i % 5)}`, // Generate unique-ish titles
    price: parseFloat(basePrice.toFixed(2)),
    category: categories[i % categories.length],
    description: 'A staple piece inspired by the colors and textures of the desert.',
    details: ['Premium natural fibers', 'Ethically manufactured'],
    image: img,
    images: [img],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    stock: Math.floor(Math.random() * 50) + 5,
    color: COLORS[i % COLORS.length],
    material: MATERIALS[i % MATERIALS.length]
  };
});

// Generate 20 Collection products
export const COLLECTIONS_PRODUCTS: Product[] = Array.from({ length: 20 }).map((_, i) => {
  const titles = [
    'Dune Shift Dress', 'Sandshell Tunic', 'Horizon Linen Pant', 'Terra Cotta Wrap',
    'Mirage Silk Camisole', 'Canyon Wall Blazer', 'Oasis Midi Skirt', 'Bedouin Scarf Top',
    'Sahara Nights Gown', 'Desert Bloom Blouse', 'Red Rock Trousers', 'Nomadic Vest',
    'Solar Flare Dress', 'Arid Zone Jacket', 'Dusty Rose Jumpsuit', 'Sandstorm Knit',
    'Mesa Verde Poncho', 'Valley Floor Shorts', 'High Noon Shirt', 'Sunset Cardigan'
  ];
  const basePrice = 80 + (i * 12) % 200;
  const img = `https://picsum.photos/seed/collection_${i + 200}/600/800`;
  
  return {
    id: `col-${i}`,
    title: titles[i] || `Collection Piece ${i+1}`,
    price: parseFloat(basePrice.toFixed(2)),
    category: i % 2 === 0 ? 'Tops' : 'Bottoms',
    description: 'Part of our signature collection, featuring earth-toned fabrics and breathable weaves.',
    details: ['Sustainable materials', 'Artisan crafted', 'Relaxed fit'],
    image: img,
    images: [img],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    stock: Math.floor(Math.random() * 30) + 2,
    color: COLORS[(i + 2) % COLORS.length],
    material: MATERIALS[(i + 3) % MATERIALS.length]
  };
});

// Generate 15 Accessory products
export const ACCESSORIES_PRODUCTS: Product[] = Array.from({ length: 15 }).map((_, i) => {
  const titles = [
    'Woven Sun Hat', 'Leather Saddle Bag', 'Turquoise Pendant', 'Desert Scarf',
    'Braided Belt', 'Canvas Tote', 'Beaded Bracelet', 'Sunglasses',
    'Ankle Boots', 'Sandals', 'Straw Clutch', 'Layered Necklace',
    'Silk Headband', 'Wide Brim Fedora', 'Leather Wristband'
  ];
  const basePrice = 30 + (i * 5) % 150;
  const img = `https://picsum.photos/seed/access_${i + 300}/600/800`;

  return {
    id: `acc-${i}`,
    title: titles[i] || `Accessory ${i+1}`,
    price: parseFloat(basePrice.toFixed(2)),
    category: 'Accessories',
    description: 'The perfect finishing touch for any desert-inspired ensemble.',
    details: ['Handmade', 'High quality materials'],
    image: img,
    images: [img],
    sizes: ['One Size'],
    stock: Math.floor(Math.random() * 100) + 10,
    color: COLORS[i % COLORS.length],
    material: MATERIALS[i % MATERIALS.length]
  };
});

export const REVIEWS: Review[] = [
  {
    id: 'r1',
    productId: 'p1',
    userId: 'u1',
    author: 'Alice Wanderer',
    rating: 5,
    title: 'Absolute perfection',
    text: 'The fabric quality is unmatched. It feels so cool against the skin even in 90 degree weather. The color is exactly as shown.',
    date: 'October 12, 2023',
    status: 'approved'
  },
  {
    id: 'r2',
    productId: 'p1',
    userId: 'u_random1',
    author: 'Marc D.',
    rating: 4,
    title: 'Great fit, slightly long',
    text: 'I love the relaxed vibe. I am 5\'4" and it is a bit long on me, but looks great tucked in. Highly recommend for the quality.',
    date: 'September 28, 2023',
    status: 'approved'
  },
  {
    id: 'r3',
    productId: 'p1',
    userId: 'u_random2',
    author: 'Sarah Jenkins',
    rating: 5,
    title: 'Staple piece',
    text: 'I have worn this three times this week. It is becoming my uniform. Need to buy the other colors!',
    date: 'September 15, 2023',
    status: 'approved'
  }
];

export const MOCK_USERS: User[] = [
  {
    id: 'admin',
    name: 'Desert Admin',
    email: 'admin@desertstyle.com',
    password: 'ahmedtarek123!!', 
    role: 'admin',
    joinedDate: '2023-01-01',
    status: 'active',
    authProvider: 'email',
    favorites: [],
    loyaltyPoints: 0
  },
  {
    id: 'staff',
    name: 'Sarah Staff',
    email: 'staff@desertstyle.com',
    password: 'password',
    role: 'staff',
    joinedDate: '2023-05-10',
    status: 'active',
    authProvider: 'email',
    favorites: [],
    loyaltyPoints: 0
  },
  {
    id: 'u1',
    name: 'Alice Wanderer',
    email: 'alice@example.com',
    password: 'password',
    phone: '+1 555 012 3456',
    role: 'user',
    joinedDate: '2023-08-15',
    status: 'active',
    profileImage: 'https://picsum.photos/seed/u1/200',
    authProvider: 'email',
    favorites: ['p1', 'p2'],
    loyaltyPoints: 1250
  },
  {
    id: 'u2',
    name: 'Bob Nomad',
    email: 'bob@example.com',
    password: 'password',
    role: 'user',
    joinedDate: '2023-09-20',
    status: 'blocked',
    profileImage: 'https://picsum.photos/seed/u2/200',
    authProvider: 'email',
    favorites: [],
    loyaltyPoints: 200
  }
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    userId: 'u1',
    customerName: 'Alice Wanderer',
    date: '2023-10-25',
    total: 129.00,
    status: 'Delivered',
    items: 1,
    itemsList: [
        { productId: 'p1', title: 'The Dune Linen Tunic', price: 129.00, quantity: 1, image: 'https://picsum.photos/seed/fashion12/200/200', size: 'M' }
    ]
  },
  {
    id: 'ord-1002',
    userId: 'u2',
    customerName: 'Bob Nomad',
    date: '2023-10-28',
    total: 234.50,
    status: 'Shipped',
    items: 2,
    itemsList: [
        { productId: 'p2', title: 'Sahara Wide-Leg Trousers', price: 145.00, quantity: 1, image: 'https://picsum.photos/seed/fashion24/200/200', size: 'L' },
        { productId: 'p3', title: 'Oasis Woven Sandals', price: 89.50, quantity: 1, image: 'https://picsum.photos/seed/fashion35/200/200', size: '42' }
    ]
  },
  {
    id: 'ord-1003',
    userId: 'u1',
    customerName: 'Alice Wanderer',
    date: '2023-10-30',
    total: 45.00,
    status: 'Processing',
    items: 1,
    itemsList: [
        { productId: 'p4', title: 'Canyon Clay Scarf', price: 45.00, quantity: 1, image: 'https://picsum.photos/seed/fashion41/200/200', size: 'One Size' }
    ]
  }
];

export const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic",
  "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
  "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Korea, North", "Korea, South", "Kosovo", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway",
  "Oman",
  "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar",
  "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
  "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen",
  "Zambia", "Zimbabwe"
];
