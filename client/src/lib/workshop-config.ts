import logo from "@assets/generated_images/modern_automotive_workshop_logo.png";

export const workshopConfig = {
  name: "NEWTECH AUTOS",
  tagline: "Workshop Management System",
  shortTagline: "Workshop Manager",
  logo: logo,
  contact: {
    phone: "+92 314 2042309",
    address: "Industrial Area, Karachi",
    email: "info@newtechautos.pk"
  },
  version: "1.0.0"
};

export type WorkshopConfig = typeof workshopConfig;
