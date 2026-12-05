export default function JsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Aakarsh Singh",
    jobTitle: "Full-Stack & Real-Time Systems Engineer",
    description:
      "Full-stack and real-time systems engineer building AI-augmented products and clean interfaces.",
    knowsAbout: [
      "Java",
      "Python",
      "TypeScript",
      "JavaScript",
      "Dart",
      "SQL",
      "React",
      "Next.js",
      "Node.js",
      "Flutter",
      "MongoDB",
      "PostgreSQL",
      "Redis",
      "AWS",
      "Docker",
      "Socket.IO",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
