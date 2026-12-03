 "use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Users, UserPlus, ShieldCheck, FileText, Images, Megaphone, Wallet, BarChart3, Settings, Menu, X, Landmark, Bell, Search } from "lucide-react";
import styles from "./admin-shell.module.css";

const nav = [
 { title: "OVERVIEW", links: [["Dashboard","/admin/dashboard",LayoutDashboard]] },
 { title: "MEMBERSHIP", links: [["Applications","/admin/applications",UserPlus],["Members","/admin/members",Users],["Administrators","/admin/administrators",ShieldCheck]] },
 { title: "CONTENT", links: [["Notices","/admin/notices",FileText],["Gallery","/admin/gallery",Images],["Movements","/admin/movements",Megaphone]] },
 { title: "REPORTS", links: [["Donations","/admin/donations",Wallet],["Reports","/admin/reports",BarChart3]] }
] as const;

export default function AdminShell({children}:{children:React.ReactNode}) {
 const path=usePathname(); const [open,setOpen]=useState(false);
 return <div className={styles.shell}>
  {open && <button className={styles.scrim} onClick={()=>setOpen(false)} aria-label="Close menu"/>}
  <aside className={`${styles.sidebar} ${open?styles.open:""}`}>
   <Link href="/admin/dashboard" className={styles.brand}><span className={styles.brandIcon}><Landmark/></span><span><b>MAHASABHA</b><small>ADMINISTRATION PORTAL</small></span><button className={styles.close} onClick={e=>{e.preventDefault();setOpen(false)}}><X/></button></Link>
   <div className={styles.workspace}><ShieldCheck size={18}/><span><b>National Office</b><small>Administration workspace</small></span><i/></div>
   <nav>{nav.map(group=><section key={group.title}><p className={styles.groupTitle}>{group.title}</p>{group.links.map(([label,href,Icon])=><Link key={href} href={href} onClick={()=>setOpen(false)} className={`${styles.navLink} ${path===href?styles.active:""}`}><Icon size={18}/>{label}</Link>)}</section>)}</nav>
   <Link href="/admin/settings" className={styles.settings}><Settings size={18}/> Settings</Link>
   <div className={styles.sidebarFoot}>MAHASABHA PORTAL <span>v1.0</span></div>
  </aside>
  <main className={styles.main}>
   <header className={styles.topbar}><button className={styles.menu} onClick={()=>setOpen(true)} aria-label="Open menu"><Menu/></button><div className={styles.crumb}>Administration <b>/</b> <strong>{path.split("/").pop()?.replaceAll("-"," ")}</strong></div><div className={styles.topRight}><label className={styles.search}><Search size={16}/><input placeholder="Search"/></label><button className={styles.bell} aria-label="Notifications"><Bell/></button><span className={styles.avatar}>NA</span><span className={styles.adminName}><b>National Admin</b><small>Super Administrator</small></span></div></header>
   <div className={styles.content}>{children}</div>
  </main>
 </div>;
}
