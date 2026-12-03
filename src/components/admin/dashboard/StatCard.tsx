import type {LucideIcon} from "lucide-react";
import {ArrowUpRight} from "lucide-react";
import styles from "./dashboard.module.css";
export default function StatCard({title,value,detail,icon:Icon,tone}:{title:string;value:string;detail:string;icon:LucideIcon;tone:string}) {
 return <article className={styles.stat}><div className={`${styles.statIcon} ${styles[tone]}`}><Icon size={20}/></div><p>{title}</p><strong>{value}</strong><small>{detail}</small><span className={styles.trend}><ArrowUpRight size={13}/> Growth</span></article>;
}
