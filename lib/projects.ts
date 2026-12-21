import { socials } from "./profile";
export type Project = {
  name: string;
  slug: string;
  period: string;
  status: "Active" | "Deployed" | "Completed";
  repo: string;
  backend: boolean;
  summary: string;
  problem: string;
  architecture: string;
  features: string[];
  tech: string[];
  demo?: string;
  screenshots?: string[];
};
export const projects: Project[] = [
  {
    name: "MediConnect",
    slug: "mediconnect",
    period: "July 2026 – Present",
    status: "Active",
    backend: true,
    repo: socials.GitHub + "/MedAccess",
    summary:
      "Find medicines at nearby pharmacies, compare prices and place orders.",
    problem:
      "Patients often have to visit several pharmacies to find a medicine in stock at a price they can afford.",
    architecture:
      "Spring Security handles JWT authentication and role-based permissions across customer, pharmacy and admin dashboards. Spring Data JPA manages inventory and pricing in MySQL. Razorpay handles payments and Cloudinary stores images.",
    features: [
      "Location-based pharmacy discovery",
      "Medicine availability and inventory tracking",
      "Pricing and order management",
      "Razorpay payments",
      "Separate customer, pharmacy and admin dashboards",
      "Cloud image management",
      "Role-based access",
    ],
    tech: [
      "Java",
      "Spring Boot",
      "Spring Security",
      "Spring Data JPA",
      "MySQL",
      "JWT",
      "Razorpay",
      "Cloudinary",
      "REST APIs",
    ],
  },
  {
    name: "HiddenUkWeb",
    slug: "hiddenukweb",
    period: "March 2026 – Present",
    status: "Active",
    backend: true,
    repo: socials.GitHub + "/HiddenUttrakhand",
    summary:
      "Discover lesser-known destinations across Uttarakhand and explore places to stay.",
    problem:
      "Travelers need a way to find less familiar destinations and check local accommodation as room availability and prices change.",
    architecture:
      "Spring Boot exposes REST APIs with JWT authentication and role-based access. ModelMapper converts between entities and DTOs. MySQL holds booking data and MinIO stores images.",
    features: [
      "Destination discovery",
      "Hotel and room management",
      "Booking and inventory workflows",
      "Seasonal and demand-based pricing",
      "MinIO image storage",
      "JWT and role-based permissions",
      "DTO mapping with ModelMapper",
    ],
    tech: [
      "Java",
      "Spring Boot",
      "Spring Data JPA",
      "Spring Security",
      "MySQL",
      "MinIO",
      "JWT",
      "REST APIs",
    ],
  },
  {
    name: "Coding Contest Platform",
    slug: "coding-platform",
    period: "August 2025 – October 2025",
    status: "Deployed",
    backend: true,
    repo: socials.GitHub + "/ACMCoding",
    summary:
      "A browser-based platform for organizing competitions and evaluating submissions. Used for more than four ACM coding competitions at university.",
    problem:
      "University organizers needed a consistent way to distribute problems, collect code and evaluate submissions during live contests.",
    architecture:
      "The Monaco editor connects to a Spring Boot REST backend. Judge0 compiles and executes submissions. MySQL stores contest data and Docker packages the deployment.",
    features: [
      "Problem management",
      "Interactive Monaco editor",
      "Judge0 compilation and execution",
      "Submission management",
      "RESTful backend",
      "Docker deployment",
    ],
    tech: [
      "Java",
      "Spring Boot",
      "MySQL",
      "Docker",
      "Monaco Editor",
      "Judge0 API",
    ],
  },
];
