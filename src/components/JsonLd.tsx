import { SITE_INFO } from "@/content/site";

export default function JsonLd() {
  const { name, contact, about, experience } = SITE_INFO;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    email: contact.email,
    url: "https://www.aakarshsingh.in/",
    jobTitle: experience[0].role,
    worksFor: { "@type": "Organization", name: experience[0].company },
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: "Indian Institute of Information Technology, Bhopal",
    },
    sameAs: [...contact.socials.map(social => social.href), contact.leetcode],
    knowsAbout: about.stackGroups.flatMap(group => group.items),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
