"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Compass,
  Users,
  Building,
  MapPin,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import styles from "./OrganizationSections.module.css";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { members } from "@/data/members";

export default function OrganizationSections() {
  const { tr, locale } = useLanguage();
  const [level, setLevel] = useState("All");
  const isHindi = locale === "hi";

  const ui = {
    all: isHindi ? "सभी स्तर" : "All Levels",
    national: isHindi ? "राष्ट्रीय" : "National",
    state: isHindi ? "राज्य" : "State",
    district: isHindi ? "जिला" : "District",
    block: isHindi ? "ब्लॉक" : "Block",
    noResults: isHindi ? "कोई सदस्य नहीं मिला।" : "No members found.",
    viewAll: isHindi ? "सभी सदस्य देखें" : "View All Members",
    verified: isHindi ? "संगठन के पदाधिकारी" : "Organization Office Bearer",
  };

  // Helper function to get the correct label based on the member's level
  const getLevelLabel = (memberLevel: string) => {
    if (isHindi) {
      if (memberLevel === "National") return "राष्ट्रीय पदाधिकारी";
      if (memberLevel === "State") return "राज्य पदाधिकारी";
      if (memberLevel === "District") return "जिला पदाधिकारी";
      if (memberLevel === "Block") return "ब्लॉक पदाधिकारी";
      return "पदाधिकारी";
    } else {
      if (memberLevel === "National") return "National Office Bearer";
      if (memberLevel === "State") return "State Office Bearer";
      if (memberLevel === "District") return "District Office Bearer";
      if (memberLevel === "Block") return "Block Office Bearer";
      return "Office Bearer";
    }
  };

  const filteredMembers = useMemo(() => {
    return members.filter(
      (member) => level === "All" || member.level.en === level
    );
  }, [level]);

  return (
    <div className={styles.wrapper}>

      {/* SECTION 1: ORGANIZATIONAL STRUCTURE */}
      <section className={styles.sectionStructure}>
        <div className={styles.container}>
          
          <div className={styles.heading}>
            <span className={styles.eyebrow}>
              {tr("organization.structure.eyebrow")}
            </span>
            <h2 className={styles.title}>
              {tr("organization.structure.title")}
            </h2>
            <p className={styles.subtitle}>
              {tr("organization.structure.desc")}
            </p>
          </div>

          <div className={styles.grid4}>
            {[
              { icon: Compass, key: "national" },
              { icon: MapPin, key: "state" },
              { icon: Building, key: "district" },
              { icon: Users, key: "block" },
            ].map(({ icon: Icon, key }) => (
              <div className={styles.structureCard} key={key}>
                <div className={styles.iconCircle}>
                  <Icon size={24} />
                </div>
                <h3>{tr(`organization.structure.${key}.title`)}</h3>
                <p>{tr(`organization.structure.${key}.desc`)}</p>
                <Link href="/members" className={styles.link}>
                  {tr("organization.structure.viewStructure")}
                  <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: MEMBERS & OFFICE BEARERS */}
      <section className={styles.sectionMembers} id="members">
        <div className={styles.container}>

          <div className={styles.heading}>
            <span className={styles.eyebrow}>
              {tr("organization.members.eyebrow")}
            </span>
            <h2 className={styles.title}>
              {tr("organization.members.title")}
            </h2>
            <p className={styles.subtitle}>
              {tr("organization.members.desc")}
            </p>
          </div>

          <div className={styles.filterBar}>
            <div className={styles.filters}>
              <select
                className={styles.select}
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                aria-label="Filter members by level"
              >
                <option value="All">{ui.all}</option>
                <option value="National">{ui.national}</option>
                <option value="State">{ui.state}</option>
                <option value="District">{ui.district}</option>
                <option value="Block">{ui.block}</option>
              </select>
            </div>
            <Link href="/members" className={styles.primaryBtn}>
              {ui.viewAll}
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className={styles.grid4}>
            {filteredMembers.length > 0 ? (
              filteredMembers.map((member) => (
                <article className={styles.officerCard} key={member.id}>
                  
                  <div className={styles.avatarWrapper}>
                    <div className={styles.avatarCircle}>
                      {member.photoUrl && (
                        <img
                          src={member.photoUrl}
                          alt={isHindi ? member.name.hi : member.name.en}
                          className={styles.memberPhoto}
                          loading="lazy"
                          onError={(e) => { e.currentTarget.style.display = "none"; }}
                        />
                      )}
                    </div>
                  </div>

                  <div className={styles.badgeWrapper}>
                    <span className={styles.memberLevel}>
                      <ShieldCheck size={12} />
                      {/* FIX: Uses the helper function to show the correct level */}
                      {getLevelLabel(member.level.en)}
                    </span>
                  </div>

                  <div className={styles.officerInfo}>
                    <h3>{isHindi ? member.name.hi : member.name.en}</h3>
                    <p className={styles.memberRole}>
                      {isHindi ? member.role.hi : member.role.en}
                    </p>
                    <div className={styles.memberLocation}>
                      <MapPin size={14} />
                      <span>{isHindi ? member.location.hi : member.location.en}</span>
                    </div>
                  </div>

                  <div className={styles.hindiNote}>
                    {ui.verified}
                  </div>

                </article>
              ))
            ) : (
              <div className={styles.emptyState}>
                <Users size={32} />
                <p>{ui.noResults}</p>
              </div>
            )}
          </div>

        </div>
      </section>

    </div>
  );
}