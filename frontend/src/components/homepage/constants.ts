// ============================================================
// components/homepage/constants.ts  —  Surmuk Storefront
// ============================================================

export const CATEGORIES = [
  { label: 'Westernwear', image: '/assets/product_clothing_1.png',       link: '/shop?category=clothing' },
  { label: 'Indianwear',  image: '/assets/tryon_model_1780328177099.png', link: '/shop?category=clothing' },
  { label: 'Men',         image: '/assets/product_clothing_2.png',       link: '/shop?category=clothing' },
  { label: 'Jewellery',   image: '/assets/hero_jewelry.png',             link: '/shop?category=jewelry' },
  { label: 'Cosmetics',   image: '/assets/hero_makeup.png',              link: '/shop?category=makeup' },
  { label: 'Footwear',    image: '/assets/product_clothing_1.png',       link: '/shop' },
  { label: 'Bags',        image: '/assets/product_jewelry_1.png',        link: '/shop' },
  { label: 'Activewear',  image: '/assets/product_clothing_2.png',       link: '/shop' },
];

export const PROMISES = [
  { title: 'Artisanal Handloom',     desc: 'Sourced directly from Jaipur weavers',  icon: '🎨' },
  { title: 'Pure Natural Fabrics',   desc: 'Organic cotton, linen & mulberry silk', icon: '🍃' },
  { title: 'Authenticity Certified', desc: 'BIS Hallmarked gold & silver accents',  icon: '🛡️' },
  { title: 'Direct Artisan Support', desc: '100% fair trade wages guaranteed',      icon: '🤝' },
];

export const TICKER_ITEMS = [
  '✦ FREE shipping on orders above ₹999',
  '✦ New arrivals every Friday',
  '✦ End of Season Sale — Up to 75% Off',
  '✦ BIS Hallmarked Jewellery',
  '✦ Handcrafted by 200+ artisans',
  '✦ Virtual Try-On Mirror now live',
  '✦ Hassle-free 30-day returns',
  '✦ COD available pan-India',
];

export const STATS = [
  { value: '2L+',  label: 'Happy Customers' },
  { value: '5K+',  label: 'Curated Products' },
  { value: '200+', label: 'Artisan Partners' },
  { value: '4.8★', label: 'Average Rating' },
];

export const LUXE_CARDS = [
  { label: 'Bridesmaid Edit',   image: '/assets/tryon_model_1780328177099.png', link: '/shop?category=clothing' },
  { label: 'Travel & Resort',   image: '/assets/hero_clothing.png',             link: '/shop?category=clothing' },
  { label: 'Sequined Diva',     image: '/assets/product_clothing_2.png',        link: '/shop?category=clothing' },
  { label: 'Under ₹20K Store',  image: '/assets/product_clothing_1.png',        link: '/shop' },
];

export const REVIEWS = [
  {
    text: "Very comfortable top - if there were more colours in the same top, I would definitely buy",
    name: "PUNITA",
    location: "Mumbai",
    avatar: "P",
    image: "/cat-saree.png"
  },
  {
    text: "Such a beautiful dress 😍 loved it.",
    name: "LAVANYA",
    location: "Delhi",
    avatar: "L",
    image: "/luxe-bridesmaid.png"
  },
  {
    text: "Purchased this kurta & it's perfect for Summers light breezy & lovely print. Perfect to soak the sweat",
    name: "RAKSHA",
    location: "Bangalore",
    avatar: "R",
    image: "/cat-kurta.png"
  },
  {
    text: "It's so comfortable and I just loved the color.. so bright and beautiful! I totally see myself wearing this for summers! ❤️",
    name: "AKANKSHA",
    location: "Delhi",
    avatar: "A",
    image: "/cat-indianwear.png"
  },
  {
    text: "Very nice looking awesome",
    name: "BHAVYA",
    location: "Bangalore",
    avatar: "B",
    image: "/cat-westernwear.png"
  },
  {
    text: "Absolutely loved the quality of the fabric! The dress fits perfectly and the color is gorgeous. Will definitely order again!",
    name: "DIYA",
    location: "Jaipur",
    avatar: "D",
    image: "/luxe-resort.png"
  },
  {
    text: "The jewellery pieces are stunning. They look so elegant and look even better in real life. Outstanding customer service too!",
    name: "PRIYA",
    location: "Pune",
    avatar: "P",
    image: "/cat-jewellery.png"
  },
  {
    text: "Super soft western wear, fits like a glove. The activewear is extremely breathable and perfect for morning runs.",
    name: "MEHAK",
    location: "Gurgaon",
    avatar: "M",
    image: "/cat-activewear.png"
  }
];

export const HERO_SLIDES = [
  {
    image: '/assets/w_banner_1.png',
    insetSrc: '/assets/w_banner_2.png',
    title: 'S Walks Paris',
    subtitle: "L'après-midi Collection 26",
    link: '/shop?category=clothing',
    positionClass: 'md:left-[48%] md:right-[10%] md:items-end md:text-right',
    titleFont: "'Pinyon Script', cursive",
    titleWeight: '400',
    titleSize: 'clamp(2.8rem, 7.5vw, 6.2rem)',
    titleColor: '#fff',
    subtitleFont: 'Outfit, sans-serif',
    subtitleColor: 'rgba(255,255,255,0.9)',
    subtitleTransform: 'uppercase',
    buttonBg: '#C41030',
    showBrandTag: true,
    align: 'right',
  },
  {
    image: '/assets/w_banner_2.png',
    insetSrc: '/assets/w_banner_3.png',
    title: 'Modern Indo-Western',
    subtitle: 'Contemporary Geometrics & Silks',
    link: '/shop?category=clothing',
    positionClass: 'md:left-[12%] md:right-[48%] md:items-start md:text-left',
    titleFont: "'Monsieur La Doulaise', cursive",
    titleWeight: '400',
    titleSize: 'clamp(3.2rem, 8vw, 7rem)',
    titleColor: '#F2E8DF',
    subtitleFont: 'Outfit, sans-serif',
    subtitleColor: '#D9C5B2',
    subtitleTransform: 'uppercase',
    buttonBg: '#8C6239',
    showBrandTag: false,
    align: 'left',
  },
  {
    image: '/assets/w_banner_3.png',
    insetSrc: '/assets/w_banner_4.png',
    title: 'Festive Celebrations',
    subtitle: 'Royal Jaipur Bridal Collection',
    link: '/shop?category=clothing',
    positionClass: 'md:left-[10%] md:right-[10%] md:items-center md:text-center',
    titleFont: 'Outfit, sans-serif',
    titleWeight: '900',
    titleSize: 'clamp(2.4rem, 6vw, 5rem)',
    titleColor: '#fff',
    subtitleFont: 'Georgia, serif',
    subtitleColor: 'rgba(255,255,255,0.85)',
    subtitleTransform: 'uppercase',
    buttonBg: '#C41030',
    showBrandTag: true,
    align: 'center',
  },
  {
    image: '/assets/w_banner_4.png',
    insetSrc: '/assets/w_banner_5.png',
    title: 'Pastel Embroidery',
    subtitle: 'Georgettes & Handcrafted Threads',
    link: '/shop?category=clothing',
    positionClass: 'md:left-[10%] md:right-[48%] md:items-start md:text-left',
    titleFont: "'Great Vibes', cursive",
    titleWeight: '400',
    titleSize: 'clamp(3.2rem, 8vw, 6rem)',
    titleColor: '#FFF0F5',
    subtitleFont: 'Outfit, sans-serif',
    subtitleColor: '#D4A5B8',
    subtitleTransform: 'uppercase',
    buttonBg: '#D4A5B8',
    showBrandTag: false,
    align: 'left',
  },
  {
    image: '/assets/w_banner_5.png',
    insetSrc: '/assets/w_banner_1.png',
    title: 'Summer Fusion',
    subtitle: 'Breezy daily fare & boho shades',
    link: '/shop',
    positionClass: 'md:left-[8%] md:right-[52%] md:items-start md:text-left',
    titleFont: "'Pinyon Script', cursive",
    titleWeight: '400',
    titleSize: 'clamp(3.2rem, 7.5vw, 6.5rem)',
    titleColor: '#fff',
    subtitleFont: 'Outfit, sans-serif',
    subtitleColor: '#B0E0E6',
    subtitleTransform: 'uppercase',
    buttonBg: '#4682B4',
    showBrandTag: true,
    align: 'left',
  }
];
