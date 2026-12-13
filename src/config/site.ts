export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Fotografia & Design",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  images: {
    profile: process.env.NEXT_PUBLIC_PROFILE_PIC_URL || "/default-profile.jpg",
    logo: process.env.NEXT_PUBLIC_LOGO_URL || "/default-logo.png",
  },
  colors: {
    primary: process.env.NEXT_PUBLIC_PRIMARY_COLOR || "#000000",
    secondary: process.env.NEXT_PUBLIC_SECONDARY_COLOR || "#FFFFFF",
    accent: process.env.NEXT_PUBLIC_ACCENT_COLOR || "#EA580C",
  },
  links: {
    instagram: "https://instagram.com/sua_conta",
  }
};