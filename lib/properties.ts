// Page copy: Figma. Details, travel times and FAQs: laadligroup.com project pages.
export type Property = {
  slug: string; short: string; name: string; tagline: string; blurb: string; cta: string; image: string; film?: string; walkthrough: string;
  subtitle: string; description: string; gallery: string[];
  facts: { label: string; value: string }[];
  about?: { title: string; paragraphs: string[] };
  highlights?: { title: string; text: string }[];
  amenities?: string[];
  nearby?: { place: string; minutes?: number }[];
  directions?: string;
  faqs?: { q: string; a: string }[];
};

const developer = { label: "Developer", value: "Laadli Group" };
const prices = "Plot sizes, current availability and pricing are shared by our sales team. Use the enquiry form or call +91 70370 30598 and we’ll send you the latest details.";

export const properties: Property[] = [
  {
    slug: "laadli-govindvan", short: "Govindvan", name: "Laadli Govindvan",
    tagline: "Gated Residential Plotted Township | Vrindavan",
    blurb: "A landmark gated residential plotted township on the VIP Road–Sunrakh Road corridor of Vrindavan.",
    cta: "Enquire now", image: "govindvan", film: "/video/govindvan",
    walkthrough: "https://otherassets.blob.core.windows.net/laadli/Laadli%20Walkthrough%20Video%204k_1-under%2060%20mb_3.mp4",
    subtitle: "Gated Residential Plotted Township | Vrindavan, Mathura",
    description: "A landmark gated residential plotted township located in the VIP Road–Sunrakh Road corridor of Vrindavan.",
    gallery: ["avenue", "villa-center", "radhavan-garden"],
    facts: [{ label: "Type", value: "Gated Residential Plotted Township" }, { label: "Location", value: "Vrindavan, Mathura" }, { label: "Status", value: "Ask us for availability" }, developer],
    about: { title: "For Those Who Want More Than a Visit to Vrindavan", paragraphs: [
      "Laadli Govindvan is a landmark gated residential plotted township by Laadli Group, strategically located in the prime VIP Road–Sunrakh Road corridor of Vrindavan.",
      "Envisioned as a residential sanctuary rooted in the spiritual soil of Vrindavan, it is a place where life slows down, where mornings begin with calm, and where the surroundings gently encourage mindful living. Wide internal roads, open green stretches and an uncluttered layout ensure that the land feels open and alive, never crowded, never rushed.",
    ] },
    highlights: [
      { title: "Spiritually enriched planning", text: "A thoughtfully designed layout inspired by the calm, order and timeless rhythm of Vrindavan." },
      { title: "Nature-led design", text: "Residential plots and landscaped pathways thoughtfully planned around greenery and open spaces." },
      { title: "Connected yet secluded", text: "Well connected to essential routes, while remaining gently distanced from noise and congestion." },
      { title: "Freedom to create your home", text: "Open plots that allow you to build at your own pace, guided by intention rather than urgency." },
    ],
    amenities: ["Club house", "Kids’ play area", "Landscape garden", "Swimming pool", "Open gym", "24×7 security", "Wide internal roads", "Jogging tracks", "Sports complex", "Gated community"],
    nearby: [
      { place: "Delhi–Mathura Highway (NH-2)", minutes: 5 }, { place: "Prem Mandir", minutes: 7 }, { place: "ISKCON Temple", minutes: 7 },
      { place: "Chandrodaya Mandir", minutes: 7 }, { place: "Banke Bihari Mandir", minutes: 10 }, { place: "Yamuna Expressway", minutes: 20 },
      { place: "Jewar International Airport", minutes: 45 },
    ],
    directions: "https://www.google.com/maps/search/?api=1&query=Laadli+Govindvan+Sunrakh+Road+Vrindavan",
    faqs: [
      { q: "Where is Laadli Govindvan located?", a: "In the prime VIP Road–Sunrakh Road corridor of Vrindavan, Mathura (Uttar Pradesh), about 7 minutes from Prem Mandir and ISKCON Temple, 10 minutes from Banke Bihari Mandir and 5 minutes from the Delhi–Mathura Highway (NH-2)." },
      { q: "What type of property is offered?", a: "Laadli Govindvan is a gated residential plotted township offering premium residential plots, so you can build a home at your own pace." },
      { q: "What are the plot sizes and prices?", a: prices },
      { q: "Can I visit the site?", a: "Yes. Book a site visit and our Relationship Manager will arrange a personalised tour of Laadli Govindvan." },
    ],
  },
  {
    slug: "laadli-shyamavan", short: "Shyamavan", name: "Laadli Shyamavan",
    tagline: "Plotted development in Khatu Shyam",
    blurb: "An integrated enclave of wide, tree-lined avenues and botanical gardens.",
    cta: "Enquire now", image: "shyamavan", film: "/video/shyamavan",
    walkthrough: "https://otherassets.blob.core.windows.net/laadli/Laadli%20Shyamavan%20Without%20text_03_1.mp4",
    subtitle: "Plotted development, Khatu Shyam",
    description: "An integrated plotted enclave of wide, tree-lined avenues and botanical gardens, planned for long-term value.",
    gallery: ["shyamavan", "shyamavan-family", "avenue"],
    facts: [{ label: "Type", value: "Plotted development" }, { label: "Location", value: "Khatu Shyam" }, { label: "Status", value: "Ask us for availability" }, developer],
    about: { title: "Where faith becomes everyday life", paragraphs: [
      "A gated plotted township on the NH-52 Jaipur–Sikar Highway, about 5 minutes from Shree Khatu Shyam Ji Mandir. The total land area of the project is 12,14,052.91 sq. ft.",
      "Rooted in the spiritual essence of Khatu Shyam Ji, Laadli Shyamavan is envisioned for those who seek more than just a piece of land: a peaceful setting to connect, belong and create a life close to what truly matters.",
    ] },
    highlights: [
      { title: "Nature-led design", text: "Green avenues, gardens and open skies planned into every part of the township." },
      { title: "Sacred surroundings", text: "Connected to Shree Khatu Shyam Ji and other regional pilgrimage destinations." },
      { title: "Peaceful way of living", text: "A calm, gated community where space, silence and balance shape everyday life." },
      { title: "Well-connected location", text: "On the NH-52 Jaipur–Sikar Highway, close to rail, schools and healthcare." },
    ],
    amenities: ["Landscape garden", "Kids’ play area", "24×7 security", "Swimming pool", "Open gym", "Meditation centre"],
    nearby: [
      { place: "Shree Shyam Dwar", minutes: 2 }, { place: "Novanta Multi Speciality Hospital", minutes: 2 }, { place: "Shree Khatu Shyam Mandir", minutes: 5 },
      { place: "Baori Railway Station", minutes: 5 }, { place: "Shree Shyam Kund", minutes: 10 }, { place: "Jeen Mata Mandir" }, { place: "Harshnath Temple" },
    ],
    directions: "https://www.google.com/maps/search/?api=1&query=Shree+Shyam+Dwar+Khatu+Shyam+Ji+Rajasthan",
    faqs: [
      { q: "Where is Laadli Shyamavan located?", a: "On the NH-52 Jaipur–Sikar Highway near Shree Shyam Dwar, Khatu Shyam Ji, District Sikar, Rajasthan." },
      { q: "What type of property is offered?", a: "Laadli Shyamavan is a gated residential plotted township, so you can build your home at your own pace." },
      { q: "What are the plot sizes and prices?", a: prices },
      { q: "Can I visit the site?", a: "Yes. Book a site visit and our Relationship Manager will arrange a personalised tour of Laadli Shyamavan." },
    ],
  },
  {
    slug: "laadli-radhavan", short: "Radhavan", name: "Laadli Radhavan",
    tagline: "Coming soon in Vrindavan",
    blurb: "An upcoming Laadli development in Vrindavan. Register your interest to receive project updates.",
    cta: "Register interest", image: "radhavan", film: "/video/radhavan",
    walkthrough: "https://otherassets.blob.core.windows.net/laadli/Laadli%20Radhavan_Rev01.mp4",
    subtitle: "Coming soon, Vrindavan, Uttar Pradesh",
    description: "An upcoming development by Laadli Group in Vrindavan. Register your interest to receive official project announcements.",
    gallery: ["radhavan-pavilion-center", "villa-center", "radhavan-garden"],
    facts: [{ label: "Type", value: "To Be Announced" }, { label: "Location", value: "Vrindavan, Uttar Pradesh" }, { label: "Status", value: "Coming Soon" }, developer],
  },
];
