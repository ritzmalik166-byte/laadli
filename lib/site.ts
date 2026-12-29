// Company details, taken from laadligroup.com. Do not edit without verification.
export const site = {
  name: "Laadli Group",
  legalName: "Laadli Infra Private Limited",
  url: "https://www.laadligroup.com",
  description:
    "Explore thoughtfully planned residential plotted developments in Vrindavan and Khatu Shyam Ji, where spiritual heritage meets the freedom to shape a future of your own.",
  phone: { display: "+91 70370 30598", href: "tel:+917037030598" },
  email: "info@laadligroup.com",
  map: "https://maps.app.goo.gl/hM65YTwyVA24okzZ6",
  // Enquiries are emailed to info@laadligroup.com through FormSubmit.
  formEndpoint: "https://formsubmit.co/ajax/info@laadligroup.com",
  social: [
    { label: "Instagram", href: "https://www.instagram.com/laadligroup.in/" },
    { label: "Facebook", href: "https://www.facebook.com/laadligroup.in" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/laadligroup/" },
    { label: "WhatsApp", href: "https://wa.me/917037030598" },
  ],
} as const;

export const nav = [
  { label: "Properties", href: "/#properties" },
  { label: "Explore", href: "/#explore" },
  { label: "Amenities", href: "/#amenities" },
  { label: "Location", href: "/#location" },
] as const;

export const budgets = ["Under ₹25 Lakh", "₹25 – 50 Lakh", "₹50 Lakh – ₹1 Cr", "Above ₹1 Cr"];
