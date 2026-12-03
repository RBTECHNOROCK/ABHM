// src/data/movements.ts

export interface Movement {
  id: string;
  title: { en: string; hi: string };
  description: { en: string; hi: string };
  category: { en: string; hi: string };
  icon: string;
  imageUrl?: string; // Optional: Add actual campaign photos later
  location: { en: string; hi: string };
  date: { en: string; hi: string };
}

export const movements: Movement[] = [
  {
    id: "m1",
    title: { en: "Public Awareness Campaign", hi: "जन-जागरूकता अभियान" },
    description: {
      en: "Spreading awareness about social harmony, education, and cultural heritage across villages and districts.",
      hi: "गांवों और जिलों में सामाजिक समरसता, शिक्षा और सांस्कृतिक विरासत के प्रति जागरूकता फैलाना।",
    },
    category: { en: "Awareness", hi: "जागरूकता" },
    icon: "📣",
    location: { en: "Pan India", hi: "सम्पूर्ण भारत" },
    date: { en: "Ongoing", hi: "सतत" },
  },
  {
    id: "m2",
    title: { en: "Social Service Initiatives", hi: "सामाजिक सेवा गतिविधियाँ" },
    description: {
      en: "Organizing health camps, distributing relief materials, and supporting underprivileged communities.",
      hi: "स्वास्थ्य शिविरों का आयोजन, राहत सामग्री वितरण और वंचित समुदायों की सहायता करना।",
    },
    category: { en: "Seva", hi: "सेवा" },
    icon: "🤝",
    location: { en: "Various Districts", hi: "विभिन्न जिले" },
    date: { en: "Completed", hi: "पूर्ण" },
  },
  {
    id: "m3",
    title: { en: "Cultural Programs", hi: "सांस्कृतिक कार्यक्रम" },
    description: {
      en: "Promoting traditional arts, organizing youth festivals, and celebrating our rich Indian festivals.",
      hi: "पारंपरिक कलाओं को बढ़ावा देना, युवा महोत्सवों का आयोजन और हमारे समृद्ध भारतीय त्योहारों को मनाना।",
    },
    category: { en: "Culture", hi: "संस्कृति" },
    icon: "🚩",
    location: { en: "State Capitals", hi: "राज्य की राजधानियाँ" },
    date: { en: "Upcoming", hi: "आगामी" },
  },
  {
    id: "m4",
    title: { en: "Community Support", hi: "सामुदायिक सहयोग" },
    description: {
      en: "Building stronger communities through environmental drives, tree plantation, and cleanliness campaigns.",
      hi: "पर्यावरण अभियान, वृक्षारोपण और स्वच्छता अभियानों के माध्यम से मजबूत समुदायों का निर्माण।",
    },
    category: { en: "Environment", hi: "पर्यावरण" },
    icon: "🌱",
    location: { en: "Local Blocks", hi: "स्थानीय ब्लॉक" },
    date: { en: "Ongoing", hi: "सतत" },
  },
];
