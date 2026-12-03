export interface Notice {
  id: string;
  title: string;
  body: string;
  date: string;
  category: string;
  attachment?: string;
  isNew?: boolean;
}

export const notices: Notice[] = [
  {
    id: "notice-1",
    title: "वार्षिक सदस्यता अभियान 2026",
    body: "अखिल भारतीय हिन्दू महासभा का वार्षिक सदस्यता अभियान प्रारंभ हो चुका है। सभी इकाइयों को 31 मार्च 2026 तक सदस्यता पंजीकरण पूर्ण करने का निर्देश दिया गया है।",
    date: "2026-02-15",
    category: "सदस्यता",
    isNew: true,
  },
  {
    id: "notice-2",
    title: "होली मिलन समारोह",
    body: "होली के पावन अवसर पर 15 मार्च 2026 को सायं 5 बजे केंद्रीय कार्यालय, दिल्ली में होली मिलन समारोह आयोजित किया जाएगा। सभी सदस्यों से उपस्थिति की प्रार्थना है।",
    date: "2026-02-10",
    category: "कार्यक्रम",
    isNew: false,
  },
  {
    id: "notice-3",
    title: "नई इकाई गठन - जयपुर",
    body: "जयपुर (राजस्थान) में महासभा की नई जिला इकाई का गठन किया गया है। श्री रामेश्वर शर्मा को जिला अध्यक्ष नियुक्त किया गया है।",
    date: "2026-01-28",
    category: "संगठन",
    isNew: false,
  },
  {
    id: "notice-4",
    title: "रक्तदान शिविर - रिपोर्ट",
    body: "दिनांक 26 जनवरी 2026 को आयोजित रक्तदान शिविर में कुल 156 यूनिट रक्त एकत्रित किया गया। सभी रक्तदाताओं का आभार।",
    date: "2026-01-27",
    category: "सेवा",
    attachment: "/documents/blood-donation-report.pdf",
    isNew: false,
  },
];