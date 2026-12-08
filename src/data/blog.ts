// src/data/blog.ts

export interface BlogPost {
  id: string;
  title: { en: string; hi: string };
  excerpt: { en: string; hi: string };
  category: { en: string; hi: string };
  date: { en: string; hi: string };
  author: { en: string; hi: string };
  imageUrl: string;
  isFeatured?: boolean;
}

export const blogPosts: BlogPost[] = [
  {
    id: "post-1",
    title: { en: "National Executive Meeting Concludes with New Resolutions", hi: "राष्ट्रीय कार्यकारिणी बैठक नए संकल्पों के साथ संपन्न" },
    excerpt: { en: "The two-day national executive meeting in New Delhi focused on expanding the organization's reach and launching new social service initiatives.", hi: "नई दिल्ली में आयोजित दो दिवसीय राष्ट्रीय कार्यकारिणी बैठक में संगठन के विस्तार और नई सामाजिक सेवा पहलों पर ध्यान केंद्रित किया गया।" },
    category: { en: "Organization", hi: "संगठन" },
    date: { en: "24 Nov 2026", hi: "24 नवम्बर 2026" },
    author: { en: "Admin", hi: "प्रशासक" },
    imageUrl: "/images/gallery/photo%20(1).jpeg",
    isFeatured: true,
  },
  {
    id: "post-2",
    title: { en: "Gau Seva Abhiyan Launched Across 10 States", hi: "10 राज्यों में गौ सेवा अभियान की शुरुआत" },
    excerpt: { en: "A massive cow protection and conservation drive has been launched to support local Gaushalas and promote rural self-sustainability.", hi: "स्थानीय गौशालाओं को सहायता और ग्रामीण आत्मनिर्भरता को बढ़ावा देने के लिए एक बड़े गौ संरक्षण अभियान की शुरुआत की गई है।" },
    category: { en: "Seva", hi: "सेवा" },
    date: { en: "20 Nov 2026", hi: "20 नवम्बर 2026" },
    author: { en: "Admin", hi: "प्रशासक" },
    imageUrl: "/images/gallery/photo%20(2).jpeg",
  },
  {
    id: "post-3",
    title: { en: "Youth Cultural Festival Draws Record Crowd", hi: "युवा सांस्कृतिक महोत्सव में उमड़ी रिकॉर्ड भीड़" },
    excerpt: { en: "Thousands of youth participated in the cultural festival showcasing traditional arts, music, and heritage.", hi: "हजारों युवाओं ने पारंपरिक कला, संगीत और विरासत को प्रदर्शित करने वाले सांस्कृतिक महोत्सव में भाग लिया।" },
    category: { en: "Culture", hi: "संस्कृति" },
    date: { en: "15 Nov 2026", hi: "15 नवम्बर 2026" },
    author: { en: "Admin", hi: "प्रशासक" },
    imageUrl: "/images/gallery/photo%20(3).jpeg",
  },
  {
    id: "post-4",
    title: { en: "Free Medical Camp Organized in Rural Areas", hi: "ग्रामीण क्षेत्रों में निःशुल्क चिकित्सा शिविर आयोजित" },
    excerpt: { en: "Over 500 patients received free checkups and medicines during the health camp organized by the district unit.", hi: "जिला इकाई द्वारा आयोजित स्वास्थ्य शिविर में 500 से अधिक रोगियों को निःशुल्क जांच और दवाएं प्रदान की गईं।" },
    category: { en: "Health", hi: "स्वास्थ्य" },
    date: { en: "10 Nov 2026", hi: "10 नवम्बर 2026" },
    author: { en: "Admin", hi: "प्रशासक" },
    imageUrl: "/images/gallery/photo%20(4).jpeg",
  }
];