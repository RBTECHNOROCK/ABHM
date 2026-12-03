// src/data/gallery.ts

export interface GalleryItem {
  id: string;
  title: { en: string; hi: string };
  category: { en: string; hi: string };
  imageUrl: string;
  aspectRatio?: "square" | "portrait" | "landscape";
}

export const galleryItems: GalleryItem[] = [
  {
    id: "g1",
    title: { en: "National Executive Meeting", hi: "राष्ट्रीय कार्यकारिणी बैठक" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallary/photo%20(4).jpg",
    aspectRatio: "landscape",
  },
  {
    id: "g2",
    title: { en: "Gau Seva and Protection", hi: "गौ सेवा एवं संरक्षण" },
    category: { en: "Seva", hi: "सेवा" },
    imageUrl: "/images/gallary/photo%20(2).jpg",
    aspectRatio: "portrait",
  },
  {
    id: "g3",
    title: { en: "Cultural Festival", hi: "सांस्कृतिक महोत्सव" },
    category: { en: "Culture", hi: "संस्कृति" },
    imageUrl: "/images/gallary/photo%20(3).jpg",
    aspectRatio: "square",
  },
  // {
  //   id: "g4",
  //   title: { en: "Tree Plantation Drive", hi: "वृक्षारोपण अभियान" },
  //   category: { en: "Environment", hi: "पर्यावरण" },
  //   imageUrl: "/images/gallary/photo%20(1).jpg",
  //   aspectRatio: "landscape",
  // },
  {
    id: "g5",
    title: { en: "Community Relief", hi: "सामुदायिक राहत" },
    category: { en: "Seva", hi: "सेवा" },
    imageUrl: "/images/gallary/photo%20(5).jpg",
    aspectRatio: "portrait",
  },
  {
    id: "g6",
    title: { en: "Educational Awards", hi: "शैक्षिक पुरस्कार" },
    category: { en: "Education", hi: "शिक्षा" },
    imageUrl: "/images/gallary/photo%20(6).jpg",
    aspectRatio: "square",
  },
  // {
  //   id: "g7",
  //   title: { en: "Traditional Deepotsav", hi: "पारंपरिक दीपोत्सव" },
  //   category: { en: "Culture", hi: "संस्कृति" },
  //   imageUrl: "/images/gallary/photo%20(7).jpg",
  //   aspectRatio: "landscape",
  // },
  {
    id: "g8",
    title: { en: "State Level Volunteers Meet", hi: "राज्य स्तरीय स्वयंसेवक बैठक" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallary/photo%20(8).jpg",
    aspectRatio: "portrait",
  },
  {
    id: "g9",
    title: { en: "Youth Convention", hi: "युवा सम्मेलन" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallary/photo%20(9).jpg",
    aspectRatio: "square",
  }
];