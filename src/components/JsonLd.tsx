export default function JsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Aakarsh Singh",
    email: "singhaakarsh28@gmail.com",
    jobTitle: "Full-Stack & AI Systems Engineer",
    alumniOf: "Indian Institute of Information Technology, Bhopal",
    sameAs: ["https://www.linkedin.com/in/aakarsh-singh-b27a5228b"],
    description:
      "Full-stack and real-time systems engineer building AI agents, scalable backends, and clean interfaces.",
    knowsAbout: [
      "Java",
      "Python",
      "TypeScript",
      "JavaScript",
      "SQL",
      "React",
      "Next.js",
      "React Native",
      "Node.js",
      "Express.js",
      "Socket.IO",
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "AWS",
      "Docker",
      "Kubernetes",
      "RAG",
      "AI Agents",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
