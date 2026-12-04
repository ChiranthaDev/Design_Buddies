export type Design = {
  slug: string;
  category: string;
  name: string;
  style: string;
  layout: string;
  colour: string;
  summary: string;
  description: string;
  priceFrom: number;
  /** First photo is the cover. */
  images: string[];
  /** Project this design was built in. */
  project: string;
};

export type Project = {
  slug: string;
  name: string;
  group: string;
  scope: string;
  summary: string;
  images: string[];
  beforeImage: string;
  area: string;
  year: string;
  duration: string;
  brief: string;
  approach: string;
  result: string;
  quote: string;
  client: string;
  service: string;
};

export type Service = {
  id: string;
  key: string;
  name: string;
  short: string;
  heading: string;
  text: string;
  included: string[];
  timeline: string;
  priceFrom: number | null;
  cardImage: string;
  image: string;
  badge?: string;
  quoteLabel: string;
  browseLabel: string;
  browseHref: string;
};

export type Member = { name: string; role: string; photo: string };
export type Faq = { q: string; a: string };

export type Details = {
  phone: string;
  phone2: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  facebook: string;
  instagram: string;
  youtube: string;
  heroImage: string;
  storyVideo: string;
  foundingStory: string;
  warranty: string;
  brands: string;
  statProjects: string;
  statYears: string;
  statCraftsmen: string;
  statWarranty: string;
  reviewQuote: string;
  reviewName: string;
  reviewDetail: string;
};

export type Content = {
  details: Details;
  designs: Design[];
  projects: Project[];
  services: Service[];
  team: Member[];
  faqs: Faq[];
};
