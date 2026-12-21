export const profile = {
  name: "Akhilesh Rawat",
  role: "Software Engineer",
  specialty: "Java Backend Developer",
  location: "Dehradun, Uttarakhand, India",
  email: "akhileshrawat242@gmail.com",
  phone: "+91 82731 51173",
  photo: "/akhilesh.jpeg",
  pdf: "/Akhilesh_Rawat_Resume.pdf",
  available: "Open to internships and full-time software engineering roles.",
  intro:
    "I build backend systems with Java, Spring Boot and MySQL, with a focus on API security, maintainability and performance.",
  about:
    "I am a software engineer specializing in Java backend development. I enjoy designing REST APIs, improving database performance, and building secure authentication and authorization systems.",
  background:
    "My work includes healthcare, tourism, and competitive programming platforms. I regularly practice data structures and algorithms to improve my problem-solving skills.",
};
export const socials = {
  GitHub: "https://github.com/AkhileshRawatGit",
  LinkedIn: "https://www.linkedin.com/in/akhilesh-rawat-613209286/",
  LeetCode: "https://leetcode.com/u/Akhileshrawat12/",
};
export const skills: Record<string, string[]> = {
  "Programming Languages": ["Java", "C++", "C", "Python"],
  "Backend and Frameworks": [
    "Spring Boot",
    "Spring Security",
    "Spring Data JPA",
    "Hibernate",
  ],
  "Database and Caching": ["MySQL", "Redis"],
  "Tools and Platforms": [
    "Git",
    "GitHub",
    "Docker",
    "Postman",
    "IntelliJ IDEA",
  ],
  "Additional Concepts": [
    "RESTful APIs",
    "JWT Authentication",
    "Role-Based Access Control",
    "Data Structures and Algorithms",
    "Object-Oriented Programming",
    "Database Optimization",
    "System Design",
  ],
};
export const university = "Swami Rama Himalayan University, Dehradun";
const school = "Shri Bharat Mandir Inter College, Uttarakhand";
export const achievements = [
  "Winner, Internal Smart India Hackathon 2025 Ideathon",
  "Top 50 Finalist, SAARHI National-Level Hackathon",
  "Information Security Certificate, Springboard, 2026",
];
export const responsibilities = [
  "Organized and managed 4+ coding competitions.",
  "Developed a coding platform used for university events.",
  "Coordinated participants and competition execution.",
];
export const notes: Record<string, string[][]> = {
  Experience: [
    [
      "Web Master",
      "September 2024 – Present",
      "ACM Student Chapter",
      university,
      ...responsibilities,
    ],
  ],
  Education: [
    [
      "B.Tech in Computer Science and Engineering",
      "August 2023 – Present",
      university,
      "CGPA 8.5",
    ],
    ["Intermediate", "May 2023", school, "91%"],
    ["High School", "May 2021", school, "93%"],
  ],
  Responsibilities: [
    ["ACM Student Chapter", "September 2024 – Present", ...responsibilities],
  ],
  Achievements: achievements.map((a) => a.split(", ")),
};
export const site =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "https://portfolio-sepia-eta-45.vercel.app");
