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

const PREVIEW_COUNT = 4;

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
    noResults: isHindi
      ? "कोई सदस्य नहीं मिला।"
      : "No members found.",
    viewAll: isHindi ? "सभी सदस्य देखें" : "View All Members",
    nationalLabel: isHindi ? "राष्ट्रीय पदाधिकारी" : "National Office Bearer",
    verified: isHindi ? "संगठन के पदाधिकारी" : "Organization Office Bearer",
  };

  // All members matching the selected level — drives the count.
  const matchedMembers = useMemo(() => {
    return members.filter(
      (member) => level === "All" || member.level.en === level
    );
  }, [level]);

  // Only a handful are shown here; the rest live on /members.
  const previewMembers = useMemo(
    () => matchedMembers.slice(0, PREVIEW_COUNT),
    [matchedMembers]
  );

  return (
    <div className={styles.wrapper}>

      {/* SECTION 1: ORGANIZATIONAL STRUCTURE */}

      <section className={styles.sectionStructure}>
        <div className={styles.container}>

          <div className={styles.heading}>
            <span className={styles.eyebrow}>
              {tr("organization.structure.eyebrow")}
            </span>

            <h2>
              {tr("organization.structure.title")}
            </h2>

            <p>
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

                <h3>
                  {tr(`organization.structure.${key}.title`)}
                </h3>

                <p>
                  {tr(`organization.structure.${key}.desc`)}
                </p>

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

            <h2>
              {tr("organization.members.title")}
            </h2>

            <p>
              {tr("organization.members.desc")}
            </p>
          </div>

          {/* FILTER TOOLBAR — search field removed, level filter kept */}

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

          {/* MEMBER COUNT */}

          {/* <div className={styles.memberCount}>
            {isHindi
              ? `कुल ${matchedMembers.length} पदाधिकारी`
              : `${matchedMembers.length} Office Bearers`}
          </div> */}

          {/* MEMBER CARDS — preview of 4, premium compact style */}

          <div className={styles.grid4}>

            {previewMembers.length > 0 ? (
              previewMembers.map((member) => (
                <article
                  className={styles.officerCard}
                  key={member.id}
                >

                  <div className={styles.avatarWrapper}>
                    <div className={styles.avatarCircle}>
                      <ShieldCheck size={22} />

                      {member.photoUrl && (
                        <img
                          src={member.photoUrl}
                          alt={
                            isHindi
                              ? member.name.hi
                              : member.name.en
                          }
                          className={styles.memberPhoto}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <div className={styles.officerInfo}>

                    <span className={styles.memberLevel}>
                      <ShieldCheck size={11} />
                      {ui.nationalLabel}
                    </span>

                    <h3>
                      {isHindi
                        ? member.name.hi
                        : member.name.en}
                    </h3>

                    <p className={styles.memberRole}>
                      {isHindi
                        ? member.role.hi
                        : member.role.en}
                    </p>

                    <div className={styles.memberLocation}>
                      <MapPin size={12} />
                      <span>
                        {isHindi
                          ? member.location.hi
                          : member.location.en}
                      </span>
                    </div>

                    <span className={styles.hindiNote}>
                      {ui.verified}
                    </span>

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

          {/* <p className={styles.footerNote}>
            {tr("organization.members.footerNote")}
          </p> */}

          {/* VIEW ALL BUTTON */}

          <div className={styles.viewAllWrapper}>
            <Link href="/members" className={styles.primaryBtn}>
              {ui.viewAll}
              <ArrowRight size={17} />
            </Link>
          </div>

        </div>
      </section>

    </div>
  );
}