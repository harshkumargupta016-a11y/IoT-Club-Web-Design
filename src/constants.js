// Asset imports (ESM)
import member1 from "./assets/member_1.jpg";
import member2 from "./assets/member_2.jpg";
import member3 from "./assets/member_3.jpg";
import member4 from "./assets/member_4.jpg";
import member5 from "./assets/member_5.jpg";
import member6 from "./assets/member_6.jpg";
import member7 from "./assets/member_7.jpg";
import member8 from "./assets/member_8.jpg";

import faculty1 from "./assets/faculty_1.jpg";
import faculty3 from "./assets/faculty_3.jpg";

import eventPhoto1 from "./assets/event_photo_1.jpg";
import eventPhoto2 from "./assets/event_photo_2.jpg";
import eventPhoto3 from "./assets/event_photo_3.jpg";
import eventPhoto4 from "./assets/event_photo_4.jpg";
import eventPhoto5 from "./assets/event_photo_5.jpg";

// Original Figma loading screen artwork dimensions & safe content bounding box
export const ORIGINAL_WIDTH = 1280;
export const ORIGINAL_HEIGHT = 720;
export const SAFE_CONTENT_WIDTH = 440;
export const TEXT_CENTER_Y = 661;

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
  path: "M0 0h8v3h-8z M4 3h7v3h-7z M7 6h5v2h-5z M8 8h5v6h-5z M7 14h5v3h-5z M4 17h7v3h-7z M0 20h8v2h-8z",
};

export const SPARKLE_COLORS = ["#f28bb3", "#ffffff", "#b39ddb", "#ffe680", "#ffd1e8"];

// Google Form link to join the IoT Club
export const JOIN_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScnlP3NwTVPIpsZT5yqUYseF_vopVRHAx3frZR9f1sQMfDUvw/viewform";

// Membership Application Track / Team & Focus Area options
export const INTEREST_CATEGORIES = [
  "Creative & Design",
  "Event Management",
  "Outreach",
  "Tech",
];

export const INTEREST_SUBCATEGORIES = {
  "Creative & Design": [
    "UI/UX & Product Design",
    "Graphic Design & Branding",
    "Video Editing & Motion Graphics",
    "Photography & Social Media Content",
  ],
  "Event Management": [
    "Workshops & Technical Sessions",
    "Hackathons & Competitions",
    "Logistics & Operations",
    "Hospitality & Stage Management",
  ],
  Outreach: [
    "Sponsorships & Partnerships",
    "Community & Campus PR",
    "Content & Copywriting",
    "External Relations",
  ],
  Tech: [
    "Embedded Systems & Microcontrollers",
    "PCB Design & Hardware Prototyping",
    "Robotics & Sensors",
    "Full-Stack & IoT Dashboards",
    "Cloud, MQTT & Edge AI",
  ],
};

// Exploration parchment cards (About / Projects section)
export const EXPLORE_CARDS = [
  {
    id: "hardware-card",
    number: "O1",
    category: "HARDWARE",
    title: "Sense & connect",
    desc: "Explore sensors, circuits, and embedded systems. Build devices that respond to the world.",
  },
  {
    id: "software-card",
    number: "O2",
    category: "SOFTWARE",
    title: "Code & control",
    desc: "Write the logic behind the hardware. Connect devices, move data, and bring prototypes to life.",
  },
  {
    id: "ai-card",
    number: "O3",
    category: "ARTIFICIAL INTELLIGENCE",
    title: "Learn & adapt",
    desc: "Experiment with models and real-world data. Explore what happens when connected things get smarter.",
  },
];

// Upcoming & Past Events using uploaded club photos
export const UPCOMING_EVENTS = [
  {
    id: "event-orientation-1",
    day: "14",
    month: "OCT",
    title: "Orientation",
    desc: "Kickoff session introducing hardware kits, microcontrollers, and club roadmap.",
    image: eventPhoto1,
    actionLabel: "Register",
    href: JOIN_FORM_URL,
  },
  {
    id: "event-workshop-2",
    day: "24",
    month: "OCT",
    title: "Hardware Lab",
    desc: "Hands-on circuit building, sensor interfacing, and rapid IoT prototyping.",
    image: eventPhoto2,
    actionLabel: "Register",
    href: JOIN_FORM_URL,
  },
];

export const PAST_EVENTS = [
  {
    id: "past-event-1",
    day: "05",
    month: "SEP",
    title: "Rover Showcase",
    desc: "Autonomous speed-tracking vehicle & embedded telemetry demo with faculty.",
    image: eventPhoto3,
    actionLabel: "View",
  },
  {
    id: "past-event-2",
    day: "18",
    month: "AUG",
    title: "IoT Project Expo",
    desc: "Smart solar tracking and connected hardware prototypes built by student teams.",
    image: eventPhoto4,
    actionLabel: "View",
  },
  {
    id: "past-event-3",
    day: "02",
    month: "AUG",
    title: "Robotics Build",
    desc: "Servo actuation and precision robotic arm control workshop.",
    image: eventPhoto5,
    actionLabel: "View",
  },
];

// Faculty leadership row
export const FACULTY = [
  {
    id: "faculty-ratnesh",
    src: faculty3,
    name: "Prof. Ratnesh Gupta",
    role: "Head of Department\nSOI",
    canConnect: true,
  },
  {
    id: "faculty-mahendra",
    src: faculty1,
    name: "Dr. Mahendra Rathore",
    role: "IOT Club Faculty Advisor",
    canConnect: true,
  },
];

// 8 Student Team Members (exact order requested by user)
export const MEMBERS = [
  { id: "member-7", src: member7, name: "Mithlesh Saini", role: "President", canConnect: true },
  { id: "member-5", src: member5, name: "Harshita Pishwe", role: "Operations lead", canConnect: true },
  { id: "member-2", src: member2, name: "Rishabh Sharma", role: "Tech lead", canConnect: true },
  {
    id: "member-4",
    src: member4,
    name: "Uday Singh Hada",
    role: "Event Management Lead",
    canConnect: true,
  },
  { id: "member-6", src: member6, name: "Divyanshi Kaushal", role: "Secretary", canConnect: true },
  { id: "member-3", src: member3, name: "Astha Pal", role: "Content & PR Lead", canConnect: true },
  {
    id: "member-1",
    src: member1,
    name: "Abhay Kumar",
    role: "Creative & Design Lead",
    canConnect: true,
  },
  {
    id: "member-8",
    src: member8,
    name: "Ayush Anand",
    role: "Outreach & Sponsorship lead",
    canConnect: true,
  },
];
