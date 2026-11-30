"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Activity, ArrowUpRight, Command, LayoutDashboard, LogOut, PlusCircle, Settings2 } from "lucide-react";
import { project } from "@/config/project";
import { signOut } from "@/lib/api";
export function AppShell({children,title,subtitle,action}:{children:ReactNode;title:string;subtitle?:string;action?:ReactNode}){
 const path=usePathname();
 const nav=[{href:"/",label:"Overview",icon:LayoutDashboard},{href:"/records",label:project.plural,icon:Command},{href:"/tools",label:"Business tools",icon:Activity}];
 return <div className="app-frame"><aside className="sidebar"><Link href="/" className="brand"><span className="brand-mark">B</span><span><b>{project.name}</b><small>WORKSPACE</small></span></Link><div className="workspace-chip"><span className="workspace-avatar">W</span><span><b>Current workspace</b><small>Workspace area</small></span><span className="chevron">⌄</span></div><div className="nav-caption">WORKSPACE</div><nav>{nav.map((item,i)=>{const Icon=item.icon;return <Link key={i} href={item.href} className={`nav-link ${path===item.href || (item.href!=="/" && path.startsWith(item.href+"/"))?"active":""}`}><Icon size={17}/><span>{item.label}</span></Link>})}</nav><div className="sidebar-bottom"><div className="sidebar-help"><b>Keep work moving</b><p>Use the workspace queue to stay on top of the next action.</p><Link href="/records">Open queue <ArrowUpRight size={13}/></Link></div><button className="nav-link logout" onClick={signOut}><LogOut size={16}/>Sign out</button><div className="user-mini"><span className="user-avatar">U</span><span><b>Signed-in account</b><small>Workspace member</small></span><Settings2 size={15}/></div></div></aside><main className="main-area"><header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>{title}</b></div><div className="top-actions"><span className="user-avatar">U</span></div></header><div className="page-content"><div className="page-heading"><div><div className="eyebrow">{project.name.toUpperCase()} WORKSPACE</div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>{children}<footer className="footer">{project.name} · Built for focused operations <span>Portfolio MVP</span></footer></div></main></div>;
}
