export const site = {
  name: "New Supertex for Medical Supplies",
  shortName: "New Supertex",
  url: process.env.SITE_URL || "https://www.newsupertex.ps",
  phoneDisplay: "+972 59 330 8327",
  phoneTel: "+972593308327",
  whatsapp: "https://wa.me/972593308327",
  email: "info@newsupertex.ps",
  website: "www.newsupertex.ps",
  social: {
    instagram: "https://www.instagram.com/newsupertex23/",
    facebook: "https://www.facebook.com/profile.php?id=61581079705943",
    youtube: "https://youtube.com/@newsupertex",
  },
} as const;

export function whatsappWithText(text: string) {
  return `${site.whatsapp}?text=${encodeURIComponent(text)}`;
}
