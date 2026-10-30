// Asset imports (must be at top for ESM)
import member1 from "./assets/member_1.jpg";
import member2 from "./assets/member_2.jpg";
import member3 from "./assets/member_3.jpg";
import member4 from "./assets/member_4.jpg";
import member5 from "./assets/member_5.jpg";
import member6 from "./assets/member_6.jpg";
import member7 from "./assets/member_7.jpg";
import member8 from "./assets/member_8.jpg";

// Original artwork dimensions and safe content bounding box
export const ORIGINAL_WIDTH = 1376;
export const ORIGINAL_HEIGHT = 768;
export const SAFE_CONTENT_WIDTH = 470;
export const TEXT_CENTER_Y = 690.5;

// Static pixel stars extracted directly from the phone extension reference
export const STATIC_STARS = [
  { left: "19.3%", top: "32%", width: 5, height: 4, color: "#a988c7" },
  { left: "45.2%", top: "24%", width: 2, height: 2, color: "#a088ca" },
  { left: "74.3%", top: "36%", width: 4, height: 4, color: "#c29dbe" },
  { left: "33.1%", top: "58%", width: 3, height: 3, color: "#d0a6c9" },
  { left: "58.8%", top: "62%", width: 3, height: 3, color: "#d0a6c9" },
  { left: "26.2%", top: "74%", width: 3, height: 2, color: "#a088ca" },
];

// Single pixel-art crescent moon from the phone extension reference
export const MOON_DATA = {
  left: "68.6%",
  top: "22%",
  width: 13,
  height: 22,
  color: "#fffdea",
  // Pixel-exact crescent arc path (width 13, height 22)
  path: "M0 0h8v3h-8z M4 3h7v3h-7z M7 6h5v2h-5z M8 8h5v6h-5z M7 14h5v3h-5z M4 17h7v3h-7z M0 20h8v2h-8z",
};

export const SPARKLE_COLORS = ["#f28bb3", "#ffffff", "#b39ddb", "#ffe680", "#ffd1e8"];

// Google Form link to join the IoT Club
export const JOIN_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScnlP3NwTVPIpsZT5yqUYseF_vopVRHAx3frZR9f1sQMfDUvw/viewform";

// Explore cards data for the About page
export const EXPLORE_CARDS = [
  {
    id: "hardware-card",
    category: "HARDWARE",
    icon: "[+]",
    title: "Sense & connect",
    desc: "Explore sensors, circuits, and embedded systems. Build devices that respond to the world.",
  },
  {
    id: "software-card",
    category: "SOFTWARE",
    icon: "</>",
    title: "Code & control",
    desc: "Write the logic behind the hardware. Connect devices, move data, and bring prototypes to life.",
  },
  {
    id: "ai-card",
    category: "ARTIFICIAL INTELLIGENCE",
    icon: "{*}",
    title: "Learn & adapt",
    desc: "Experiment with models and real-world data. Explore what happens when connected things get smarter.",
  },
];

// Home page focus area tracks
export const TRACKS = [
  "HARDWARE",
  "SOFTWARE",
  "ARTIFICIAL INTELLIGENCE",
];

// People page member data
// Order: member_7, member_5, member_2, member_4, member_6, member_3, member_1, member_8
export const MEMBERS = [
  { id: "member-7", src: member7, name: "Mithlesh Saini",    role: "President" },
  { id: "member-5", src: member5, name: "Harshita Pishwe",   role: "Operations lead" },
  { id: "member-2", src: member2, name: "Rishabh Sharma",    role: "Tech lead" },
  { id: "member-4", src: member4, name: "Uday Singh Hada",   role: "Event Management Lead" },
  { id: "member-6", src: member6, name: "Divyanshi Kaushal", role: "Secretary" },
  { id: "member-3", src: member3, name: "Astha Pal",         role: "Content & PR Lead" },
  { id: "member-1", src: member1, name: "Abhay Kumar",       role: "Creative & Design Lead" },
  { id: "member-8", src: member8, name: "Ayush Anand",       role: "Outreach & Sponsorship lead" },
];
