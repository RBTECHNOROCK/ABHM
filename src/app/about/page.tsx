import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { corePriorities, trustObjectives } from "@/data/about";

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="हमारे बारे में"
        description="संगठन का परिचय, उद्देश्य, दृष्टि और संगठनात्मक कार्यप्रणाली।"
      />

      {/* Intro Section */}
      <ContentSection cream>
        <div className="two-col">
          <article className="content-card">
            <h2>संगठन का परिचय</h2>
            <p>
              अखिल भारतीय हिन्दू महासभा एक राष्ट्रव्यापी संगठन है जो सनातन धर्म, संस्कृति, 
              और भारतीय परंपराओं के संरक्षण एवं प्रचार-प्रसार हेतु कार्यरत है।
            </p>
            <p>
              संगठन का उद्देश्य समाज के सभी वर्गों को एकजुट करना, सामाजिक समानता लाना, 
              और राष्ट्र निर्माण में सक्रिय सहभागिता निभाना है।
            </p>
          </article>
          <article className="content-card">
            <h2>हमारी दृष्टि</h2>
            <p>
              एक जागरूक, संगठित और उत्तरदायी समाज का निर्माण जो अपनी सांस्कृतिक 
              विरासत पर गर्व करे और राष्ट्रहित में सदैव तत्पर रहे।
            </p>
            <h3>हमारा मिशन</h3>
            <p>
              सामाजिक सहभागिता, सेवा गतिविधियों और संगठनात्मक समन्वय को 
              सुव्यवस्थित करते हुए समाज के अंतिम व्यक्ति तक पहुँचना।
            </p>
          </article>
        </div>
      </ContentSection>

      {/* Priorities Grid */}
      <ContentSection>
        <div className="section-heading">
          <div className="eyebrow">हमारी प्राथमिकताएँ</div>
          <h2>उद्देश्य एवं कार्यक्षेत्र</h2>
        </div>
        <div className="grid-4">
          {corePriorities.map((item) => (
            <div className="info-card" key={item.title}>
              <div className="round-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </ContentSection>

      {/* The Objectives Section (Updated Title) */}
      <ContentSection cream>
        <div className="section-heading" style={{ textAlign: "center", marginBottom: "48px" }}>
          <div className="eyebrow">संकल्प</div>
          <h2 style={{ fontSize: "36px", fontWeight: 800, color: "#0f172a", margin: "12px 0 16px" }}>
            हमारे उद्देश्य
          </h2>
          <p style={{ fontSize: "16px", color: "#64748b", maxWidth: "600px", margin: "0 auto" }}>
            धर्म, संस्कृति, शिक्षा, स्वास्थ्य, सेवा और राष्ट्र निर्माण के हमारे मुख्य संकल्प।
          </p>
        </div>
        
        {/* We use inline styles here to ensure the list looks premium 
            without needing to edit your global CSS */}
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          gap: "16px", 
          maxWidth: "960px", 
          margin: "0 auto" 
        }}>
          {trustObjectives.map((objective, index) => (
            <div 
              key={index} 
              style={{ 
                display: "flex", 
                alignItems: "flex-start", 
                gap: "20px", 
                background: "#ffffff", 
                padding: "24px", 
                borderRadius: "12px", 
                border: "1px solid #e2e8f0",
                boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
                transition: "all 0.2s ease"
              }}
            >
              {/* Premium Number Badge */}
              <div style={{ 
                flexShrink: 0, 
                width: "40px", 
                height: "40px", 
                background: "#ea580c", /* Saffron */
                color: "#ffffff", 
                fontSize: "18px", 
                fontWeight: 700, 
                borderRadius: "50%", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center",
                boxShadow: "0 4px 6px rgba(234, 88, 12, 0.2)"
              }}>
                {index + 1}
              </div>
              
              {/* Objective Text */}
              <p style={{ 
                margin: 0, 
                fontSize: "16px", 
                color: "#1e293b", 
                lineHeight: "1.7",
                paddingTop: "8px",
                fontWeight: 500
              }}>
                {objective}
              </p>
            </div>
          ))}
        </div>
      </ContentSection>
    </>
  );
}