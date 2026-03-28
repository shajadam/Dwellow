export interface Property {
  slug: string;
  title: string;
  location: string;
  price: number;
  priceUnit: "lakh" | "crore";
  bedrooms: number;
  bathrooms: number;
  area: number;
  type: "apartment" | "villa" | "plot";
  status: "ready" | "under-construction" | "upcoming";
  builder: string;
  images: string[];
  description: string;
  amenities: string[];
  nearInfopark: boolean;
}

export interface Builder {
  slug: string;
  name: string;
  logo: string;
  projectCount: number;
  description: string;
  established: number;
  location: string;
}

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
}

export interface NavLink {
  label: string;
  href: string;
}
