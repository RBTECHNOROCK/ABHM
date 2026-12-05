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
    imageUrl: "/images/gallery/photo%20(1).jpeg",
    aspectRatio: "square",
  },
  {
    id: "g2",
    title: { en: "Gau Seva and Protection", hi: "गौ सेवा एवं संरक्षण" },
    category: { en: "Seva", hi: "सेवा" },
    imageUrl: "/images/gallery/photo%20(2).jpeg",
    aspectRatio: "portrait",
  },
  {
    id: "g3",
    title: { en: "Cultural Festival", hi: "सांस्कृतिक महोत्सव" },
    category: { en: "Culture", hi: "संस्कृति" },
    imageUrl: "/images/gallery/photo%20(3).jpeg",
    aspectRatio: "portrait",
  },
  {
    id: "g4",
    title: { en: "Tree Plantation Drive", hi: "वृक्षारोपण अभियान" },
    category: { en: "Environment", hi: "पर्यावरण" },
    imageUrl: "/images/gallery/photo%20(4).jpeg",
    aspectRatio: "landscape",
  },
  {
    id: "g5",
    title: { en: "Community Relief", hi: "सामुदायिक राहत" },
    category: { en: "Seva", hi: "सेवा" },
    imageUrl: "/images/gallery/photo%20(5).jpeg",
    aspectRatio: "portrait",
  },
  {
    id: "g6",
    title: { en: "Educational Awards", hi: "शैक्षिक पुरस्कार" },
    category: { en: "Education", hi: "शिक्षा" },
    imageUrl: "/images/gallery/photo%20(6).jpeg",
    aspectRatio: "square",
  },
  {
    id: "g7",
    title: { en: "Traditional Deepotsav", hi: "पारंपरिक दीपोत्सव" },
    category: { en: "Culture", hi: "संस्कृति" },
    imageUrl: "/images/gallery/photo%20(7).jpeg",
    aspectRatio: "landscape",
  },
  {
    id: "g8",
    title: { en: "State Level Volunteers Meet", hi: "राज्य स्तरीय स्वयंसेवक बैठक" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallery/photo%20(8).jpeg",
    aspectRatio: "portrait",
  },
  {
    id: "g9",
    title: { en: "Youth Convention", hi: "युवा सम्मेलन" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallery/photo%20(9).jpeg",
    aspectRatio: "square",
  },
  {
    id: "g10",
    title: { en: "Social Awareness Campaign", hi: "सामाजिक जागरूकता अभियान" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallery/photo%20(19).jpeg",
    aspectRatio: "landscape",
  },
  {
    id: "g11",
    title: { en: "Women Empowerment Meet", hi: "महिला सशक्तिकरण बैठक" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallery/photo%20(20).jpeg",
    aspectRatio: "portrait",
  },
  {
    id: "g12",
    title: { en: "Youth Leadership Summit", hi: "युवा नेतृत्व शिखर सम्मेलन" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallery/photo%20(21).jpeg",
    aspectRatio: "square",
  },
  {
    id: "g13",
    title: { en: "Blood Donation Camp", hi: "रक्तदान शिविर" },
    category: { en: "Seva", hi: "सेवा" },
    imageUrl: "/images/gallery/photo%20(22).jpeg",
    aspectRatio: "landscape",
  },
  {
    id: "g14",
    title: { en: "Environmental Awareness", hi: "पर्यावरण जागरूकता" },
    category: { en: "Environment", hi: "पर्यावरण" },
    imageUrl: "/images/gallery/photo%20(23).jpeg",
    aspectRatio: "portrait",
  },
  {
    id: "g15",
    title: { en: "Cultural Performance", hi: "सांस्कृतिक प्रस्तुति" },
    category: { en: "Culture", hi: "संस्कृति" },
    imageUrl: "/images/gallery/photo%20(24).jpeg",
    aspectRatio: "square",
  },
  {
    id: "g16",
    title: { en: "Community Gathering", hi: "सामुदायिक सभा" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallery/photo%20(25).jpeg",
    aspectRatio: "square",
  },
  {
    id: "g17",
    title: { en: "Educational Seminar", hi: "शैक्षिक संगोष्ठी" },
    category: { en: "Education", hi: "शिक्षा" },
    imageUrl: "/images/gallery/photo%20(26).jpeg",
    aspectRatio: "portrait",
  },
  {
    id: "g18",
    title: { en: "Relief Distribution Drive", hi: "राहत वितरण अभियान" },
    category: { en: "Seva", hi: "सेवा" },
    imageUrl: "/images/gallery/photo%20(27).jpeg",
    aspectRatio: "square",
  },
  {
    id: "g19",
    title: { en: "Youth Sports Meet", hi: "युवा खेलकूद प्रतियोगिता" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallery/photo%20(28).jpeg",
    aspectRatio: "landscape",
  },
  {
    id: "g20",
    title: { en: "Traditional Celebration", hi: "पारंपरिक उत्सव" },
    category: { en: "Culture", hi: "संस्कृति" },
    imageUrl: "/images/gallery/photo%20(29).jpeg",
    aspectRatio: "portrait",
  },
  {
    id: "g21",
    title: { en: "Volunteer Training", hi: "स्वयंसेवक प्रशिक्षण" },
    category: { en: "Events", hi: "कार्यक्रम" },
    imageUrl: "/images/gallery/photo%20(30).jpeg",
    aspectRatio: "square",
  },
  {
    id: "g22",
    title: { en: "Community Health Camp", hi: "सामुदायिक स्वास्थ्य शिविर" },
    category: { en: "Seva", hi: "सेवा" },
    imageUrl: "/images/gallery/photo%20(31).jpeg",
    aspectRatio: "landscape",
  }
];