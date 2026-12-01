// Office location pages (/offices/<slug>). Only offices with confirmed details are listed here; the footer links an office
// to its page when its footer label is in `labels`. Used by the page, the footer, the sitemap/SEO (server) and the chatbot.
export const OFFICES = [
  {
    slug: 'mumbai',
    city: 'Mumbai',
    title: 'Mumbai Office',
    labels: ['Mumbai Office'], // footer entries that link here
    address: ['1701, One World Centre, Floor 17, Tower 2B,', '841, Senapati Bapat Marg,', 'Mumbai – 400013, India'],
    phone: '+91-22-6658-8000',
    email: 'contactus@dsklegal.com',
    website: 'dsklegal.com',
    mapQuery: 'One World Centre, Tower 2B, Senapati Bapat Marg, Lower Parel, Mumbai 400013', // the embedded map drops a pin on this place
  },
];
export const officeFor = (label) => OFFICES.find((o) => o.labels.some((l) => l.toLowerCase() === String(label).trim().toLowerCase()));
export const officeBySlug = (slug) => OFFICES.find((o) => o.slug === slug);
