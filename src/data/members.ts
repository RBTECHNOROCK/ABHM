// src/data/members.ts

export interface Member {
  id: string;
  name: { en: string; hi: string };
  role: { en: string; hi: string };
  level: { en: string; hi: string };
  location: { en: string; hi: string };
  photoUrl?: string;
}

export const members: Member[] = [
  // =========================================
  // NATIONAL MEMBERS (Hierarchy Order)
  // =========================================
  {
    id: "m1",
    name: { en: "Swami Vijay Narayan Bhatt", hi: "स्वामी विजय नारायण भट्ट" },
    role: {
      en: "National President / Director / Administrator",
      hi: "राष्ट्रीय अध्यक्ष / संचालक / व्यवस्थापक",
    },
    level: { en: "National", hi: "राष्ट्रीय" },
    location: { en: "Uttar Pradesh", hi: "उत्तर प्रदेश" },
    photoUrl:
      "/images/members/स्वामी%20विजय%20नारायण%20भट्ट%20राष्ट्रीय%20अध्यक्ष%20_संचालक%20_व्यवस्थापक.jpeg",
  },
  {
    id: "m2",
    name: { en: "Advocate Anil Kumar Sharma", hi: "एडवोकेट अनिल कुमार शर्मा" },
    role: {
      en: "National Coordinator - In Charge",
      hi: "राष्ट्रीय संयोजक - प्रभारी",
    },
    level: { en: "National", hi: "राष्ट्रीय" },
    location: { en: "Uttar Pradesh", hi: "उत्तर प्रदेश" },
    photoUrl:
      "/images/members/राष्ट्रीय%20संयोजक%20-%20प्रभारी%20एडवोकेट%20अनिल%20कुमार%20शर्मा%20.jpeg",
  },
  {
    id: "m3",
    name: {
      en: "Shri Shri 1008 Mahamandaleshwar Swami Ishwar Das Ji Maharaj",
      hi: "श्री श्री 1008 महामंडलेश्वर स्वामी ईश्वर दास जी महाराज",
    },
    role: { en: "National Chief Patron", hi: "राष्ट्रीय मुख्य संरक्षक" },
    level: { en: "National", hi: "राष्ट्रीय" },
    location: { en: "Uttarakhand", hi: "उत्तराखंड" },
    photoUrl:
      "/images/members/राष्ट्रीय%20मुख्य%20संरक्षक%20श्री%20श्री%201008%20महामंडलेश्वर%20स्वामी%20ईश्वर%20दास%20जी%20महाराज.jpeg",
  },
  {
    id: "m4",
    name: {
      en: "Shri Shri 1008 Shri Mahant Shri Gaurishankar Das Ji Maharaj",
      hi: "श्री श्री 1008 श्री महंत श्री गौरीशंकर दास जी महाराज",
    },
    role: {
      en: "National Patron (Shri Hanuman Garhi, Shri Dham Ayodhya Ji)",
      hi: "राष्ट्रीय संरक्षक (श्री हनुमान गढ़ी, श्रीधाम अयोध्या जी)",
    },
    level: { en: "National", hi: "राष्ट्रीय" },
    location: { en: "Uttar Pradesh", hi: "उत्तर प्रदेश" },
    photoUrl:
      "/images/members/परम पूज्य श्री श्री 1008 श्री महंत श्री गौरीशंकर दास जी.jpeg",
  },
  {
    id: "m5",
    name: {
      en: "Shri Shri 1008 Mahamandaleshwar Sadhvi Anjani Deva Nandgiri Ji Maharaj",
      hi: "श्री श्री १००८ महामंडलेश्वर साध्वी अंजनी देवा नंदगिरी जी महाराज",
    },
    role: {
      en: "National Patron (Panchayati Akhada Shri Niranjani)",
      hi: "राष्ट्रीय संरक्षक",
    },
    level: { en: "National", hi: "राष्ट्रीय" },
    location: { en: "Haryana", hi: "हरियाणा" },
    photoUrl:
      "/images/members/राष्ट्रीय%20संरक्षक%20पंचायती%20अखाड़ा%20श्री%20निरंजनी_साध्वी%20अंजनी%20देवा%20नंदगिरी%20जी%20महाराज.jpeg",
  },
  {
    id: "m6",
    name: {
      en: "Mahant Jagdishwar Das Ji Maharaj",
      hi: "महंत जगदीश्वर दास जी महाराज",
    },
    role: { en: "National Spokesperson", hi: "राष्ट्रीय प्रवक्ता" },
    level: { en: "National", hi: "राष्ट्रीय" },
    location: { en: "Uttar Pradesh", hi: "उत्तर प्रदेश" },
    photoUrl:
      "/images/members/राष्ट्रीय%20प्रवक्ता%20महंत%20जगदीश्वर%20दास%20जी%20महाराज.jpeg",
  },
  {
    id: "m7",
    name: { en: "Shivam Dubey", hi: "शिवम् दुबे" },
    role: { en: "National Office Secretary", hi: "राष्ट्रीय कार्यालय सचिव" },
    level: { en: "National", hi: "राष्ट्रीय" },
    location: { en: "Haryana", hi: "हरियाणा" },
    photoUrl:
      "/images/members/शिवम्%20दुबे%20जिला%20अध्यक्ष%20फरीदाबाद-राष्ट्रीय%20कार्यालय%20सचिव.jpeg",
  },

  // =========================================
  // STATE MEMBERS (Haryana) — Note the level is now "State"
  // =========================================
  {
    id: "m8",
    name: {
      en: "Bhanu Priya",
      hi: "भानु प्रिया",
    },
    role: {
      en: "Secretary, Women's Wing (Haryana State)",
      hi: "सचिव महिला मोर्चा",
    },
    level: { en: "State", hi: "राज्य" },
    location: { en: "Haryana", hi: "हरियाणा" },
    photoUrl:
      "/images/members/भानु प्रिया- सचिव महिला मोर्चा (हरियाणा प्रदेश).jpeg",
  },
  {
    id: "m9",
    name: { en: "Shri Ravi Dutt Sharma", hi: "श्री रवि दत्त शर्मा" },
    role: {
      en: "Haryana State Vice President",
      hi: "हरियाणा प्रदेश उपाध्यक्ष",
    },
    level: { en: "State", hi: "राज्य" }, // ✅ Fixed
    location: { en: "Haryana", hi: "हरियाणा" },
    photoUrl:
      "/images/members/रवि%20दत्त%20शर्मा%20हरियाणा%20प्रदेश%20उपाध्यक्ष.jpeg",
  },
  {
    id: "m10",
    name: { en: "Shri Sudhir Sharma", hi: "श्री सुधीर शर्मा" },
    role: { en: "Haryana State Spokesperson", hi: "हरियाणा प्रदेश प्रवक्ता" },
    level: { en: "State", hi: "राज्य" }, // ✅ Fixed
    location: { en: "Haryana", hi: "हरियाणा" },
    photoUrl:
      "/images/members/सुधीर%20शर्मा%20हरियाणा%20प्रदेश%20प्रवक्ता.jpeg",
  },
  {
    id: "m11",
    name: { en: "Shri Akhil Shrivastava", hi: "श्री अखिल श्रीवास्तव" },
    role: { en: "Haryana State Coordinator", hi: "हरियाणा प्रदेश संयोजक" },
    level: { en: "State", hi: "राज्य" }, // ✅ Fixed
    location: { en: "Haryana", hi: "हरियाणा" },
    photoUrl:
      "/images/members/अखिल%20श्रीवास्तव%20हरियाणा%20प्रदेश%20संयोजक.jpeg",
  },
];
