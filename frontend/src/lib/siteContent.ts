export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://surmuk.com';

export type FooterLink = {
  label: string;
  href: string;
  description: string;
  group: 'support' | 'company' | 'about';
};

export type CategorySeoPage = {
  slug: string;
  title: string;
  heading: string;
  description: string;
  keywords: string[];
  shopHref: string;
  sections: Array<{ title: string; text: string }>;
};

export const categorySeoPages: CategorySeoPage[] = [
  {
    slug: 'women-fashion',
    title: 'Women Fashion Online India | Surmuk',
    heading: 'Women Fashion Online at Surmuk',
    description: 'Shop women fashion online at Surmuk including kurtas, dresses, lingerie, jewellery, makeup, and everyday style essentials with secure checkout and COD support.',
    keywords: ['women fashion online India', 'women clothing online', 'Surmuk fashion', 'kurta online', 'women ethnic wear'],
    shopHref: '/shop?category=clothing',
    sections: [
      { title: 'Curated Indian fashion', text: 'Discover everyday clothing, festive styles, comfortable innerwear, and trend-led outfits selected for Indian shoppers.' },
      { title: 'Easy shopping experience', text: 'Use filters for price, size, category, and style. Add products to wishlist, cart, or try eligible styles virtually.' },
      { title: 'Delivery and payment', text: 'Surmuk supports common Indian ecommerce needs including UPI, cards, cash on delivery, shipping updates, and returns.' },
    ],
  },
  {
    slug: 'kurtas',
    title: 'Women Kurta Online | Kurta Sets and Ethnic Wear | Surmuk',
    heading: 'Women Kurta Online',
    description: 'Buy women kurtas, ethnic wear, kurta sets, and stylish everyday outfits online at Surmuk with size options, offers, COD, and fast delivery support.',
    keywords: ['women kurta online', 'kurta set online', 'ethnic wear online', 'Jaipur kurta shopping', 'Surmuk kurta'],
    shopHref: '/shop?category=clothing&search=kurta',
    sections: [
      { title: 'Everyday and occasion kurtas', text: 'Explore simple daily kurtas, festive looks, printed styles, dupatta sets, and comfortable cotton blend options.' },
      { title: 'Made for Indian sizing', text: 'Check available sizes and product details before adding to bag. Product pages include delivery, offers, and specifications.' },
      { title: 'Style with jewellery', text: 'Pair kurtas with Surmuk jewellery, makeup, and beauty picks for a complete shopping look.' },
    ],
  },
  {
    slug: 'jewellery',
    title: 'Jewellery Online India | Fashion Jewellery for Women | Surmuk',
    heading: 'Jewellery Online for Women',
    description: 'Shop fashion jewellery online at Surmuk. Find earrings, necklaces, occasion jewellery, gifting picks, and everyday accessories for Indian outfits.',
    keywords: ['jewellery online India', 'fashion jewellery women', 'earrings online', 'necklace online', 'Surmuk jewellery'],
    shopHref: '/shop?category=jewelry',
    sections: [
      { title: 'Fashion jewellery picks', text: 'Browse jewellery that works with kurtas, sarees, western wear, gifting, office looks, and festive styling.' },
      { title: 'Useful product details', text: 'Product pages show price, offers, image views, specifications, and availability so users can decide faster.' },
      { title: 'Built for gifting', text: 'Find accessible styles and support pages for bulk orders, gift cards, delivery, and customer service.' },
    ],
  },
  {
    slug: 'lingerie',
    title: 'Lingerie Online India | Bras, Briefs and Innerwear | Surmuk',
    heading: 'Lingerie and Innerwear Online',
    description: 'Shop lingerie, bras, briefs, innerwear, leggings, and comfort essentials online at Surmuk with size filters, discreet shopping, and secure checkout.',
    keywords: ['lingerie online India', 'bra online', 'briefs online women', 'innerwear online', 'Surmuk lingerie'],
    shopHref: '/shop?category=clothing&search=lingerie',
    sections: [
      { title: 'Comfort-first essentials', text: 'Find daily wear bras, briefs, bralettes, leggings, and soft innerwear options for regular use.' },
      { title: 'Size-led shopping', text: 'Use size filters and product details to choose the right option before checkout.' },
      { title: 'Private and secure', text: 'Surmuk checkout supports secure payments and clear order updates for a confident shopping flow.' },
    ],
  },
  {
    slug: 'beauty-makeup',
    title: 'Beauty Products and Makeup Online | Surmuk',
    heading: 'Beauty Products and Makeup Online',
    description: 'Buy makeup, cosmetics, lipstick, beauty essentials, and styling picks online at Surmuk for everyday and festive looks.',
    keywords: ['makeup online India', 'beauty products online', 'lipstick online', 'cosmetics online', 'Surmuk beauty'],
    shopHref: '/shop?category=makeup',
    sections: [
      { title: 'Makeup for daily and occasion looks', text: 'Browse beauty products that match Indian fashion, jewellery, and occasion styling needs.' },
      { title: 'Easy discovery', text: 'Search lipstick, makeup, cosmetics, or beauty products and filter by category or price.' },
      { title: 'Style support', text: 'Use the Surmuk AI stylist for quick recommendations across jewellery, outfits, makeup, delivery, and returns.' },
    ],
  },
];

export const footerColumns: Array<{ heading: string; links: FooterLink[] }> = [
  {
    heading: 'LET US HELP YOU',
    links: [
      {
        label: 'Order Tracking',
        href: '/support/order-tracking',
        group: 'support',
        description: 'Track your Surmuk orders, delivery status, dispatch updates, and estimated arrival dates.',
      },
      {
        label: 'Bulk Orders',
        href: '/support/bulk-orders',
        group: 'support',
        description: 'Request bulk fashion, jewellery, gifting, and team order support from Surmuk.',
      },
      {
        label: 'Store Locator',
        href: '/support/store-locator',
        group: 'support',
        description: 'Find Surmuk service locations, pickup points, and local shopping assistance.',
      },
      {
        label: 'Furniture Warranty Policy',
        href: '/support/warranty-policy',
        group: 'support',
        description: 'Read warranty, care, and after-sales assistance policies for eligible Surmuk products.',
      },
      {
        label: 'Gift Card',
        href: '/support/gift-card',
        group: 'support',
        description: 'Buy or redeem Surmuk gift cards for fashion, jewellery, cosmetics, and festive gifting.',
      },
      {
        label: 'Franchise Enquiry Form',
        href: '/support/franchise-enquiry',
        group: 'support',
        description: 'Connect with Surmuk for franchise, seller, and local business partnership enquiries.',
      },
      {
        label: 'Interior Design Studio',
        href: '/support/design-studio',
        group: 'support',
        description: 'Explore styling, design, and curated shopping help from Surmuk specialists.',
      },
    ],
  },
  {
    heading: 'SUPPORT',
    links: [
      {
        label: 'Customer Service',
        href: '/support/customer-service',
        group: 'support',
        description: 'Get help with Surmuk orders, products, payments, delivery, exchanges, and account issues.',
      },
      {
        label: 'How To Order',
        href: '/support/how-to-order',
        group: 'support',
        description: 'Learn how to search products, add to bag, choose payment method, and place orders on Surmuk.',
      },
      {
        label: 'Billing & Payments',
        href: '/support/billing-payments',
        group: 'support',
        description: 'Understand Surmuk payment options including UPI, cards, net banking, EMI, and cash on delivery.',
      },
      {
        label: 'Shipping & Delivery',
        href: '/support/shipping-delivery',
        group: 'support',
        description: 'Read Surmuk shipping charges, delivery timelines, pincode serviceability, and courier updates.',
      },
      {
        label: 'Return & Exchanges',
        href: '/support/returns-exchanges',
        group: 'support',
        description: 'Check Surmuk return, replacement, refund, and exchange support for eligible products.',
      },
      {
        label: 'FAQs',
        href: '/support/faqs',
        group: 'support',
        description: 'Quick answers for common Surmuk ecommerce questions from Indian shoppers.',
      },
    ],
  },
  {
    heading: 'COMPANY',
    links: [
      {
        label: 'Investor Relations',
        href: '/company/investor-relations',
        group: 'company',
        description: 'Learn about Surmuk business updates, brand growth, and future ecommerce plans.',
      },
      {
        label: 'Contact Us',
        href: '/company/contact-us',
        group: 'company',
        description: 'Contact Surmuk for customer support, business enquiries, seller support, and partnerships.',
      },
      {
        label: 'In The News',
        href: '/company/news',
        group: 'company',
        description: 'Read Surmuk announcements, brand stories, launches, and media updates.',
      },
      {
        label: 'Careers',
        href: '/company/careers',
        group: 'company',
        description: 'Explore career opportunities with Surmuk across ecommerce, fashion, operations, and technology.',
      },
      {
        label: 'Terms Of Use',
        href: '/company/terms-of-use',
        group: 'company',
        description: 'Read the terms and conditions for using the Surmuk ecommerce website and services.',
      },
      {
        label: 'Privacy Policy',
        href: '/company/privacy-policy',
        group: 'company',
        description: 'Learn how Surmuk collects, protects, and uses customer information.',
      },
    ],
  },
  {
    heading: 'ABOUT SURMUK',
    links: [
      {
        label: '10 Years of Surmuk',
        href: '/about/10-years-of-surmuk',
        group: 'about',
        description: 'Discover the Surmuk journey, milestones, and growth as an Indian fashion ecommerce brand.',
      },
      {
        label: 'Philosophy',
        href: '/about/philosophy',
        group: 'about',
        description: 'Our approach to Indian fashion, jewellery, beauty, quality, affordability, and customer trust.',
      },
      {
        label: 'Organic Certification',
        href: '/about/organic-certification',
        group: 'about',
        description: 'Information about Surmuk quality checks, certifications, product sourcing, and brand standards.',
      },
      {
        label: 'The Surmuk School',
        href: '/about/surmuk-school',
        group: 'about',
        description: 'Surmuk learning, styling, seller education, and fashion knowledge resources.',
      },
      {
        label: 'About Us',
        href: '/about/about-us',
        group: 'about',
        description: 'Know Surmuk, an Indian ecommerce destination for women fashion, jewellery, beauty, and lifestyle.',
      },
      {
        label: 'Fabfamily',
        href: '/about/fabfamily',
        group: 'about',
        description: 'Join the Surmuk community for fashion inspiration, offers, style stories, and shopping benefits.',
      },
      {
        label: 'Blog',
        href: '/about/blog',
        group: 'about',
        description: 'Read Surmuk blogs on kurta styling, jewellery trends, makeup tips, gifting, and Indian fashion.',
      },
    ],
  },
];

export const allFooterLinks = footerColumns.flatMap((column) => column.links);

export const extraInfoPages: FooterLink[] = [
  {
    label: 'Surmuk Mobile App',
    href: '/support/mobile-app',
    group: 'support',
    description: 'Install the Surmuk shopping app for faster checkout, order tracking, wishlist, offers, and fashion updates.',
  },
];

export const allInfoPages = [...allFooterLinks, ...extraInfoPages];

export function getInfoPage(group: FooterLink['group'], slug: string) {
  return allInfoPages.find((link) => link.group === group && link.href === `/${group}/${slug}`);
}
