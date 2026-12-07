import { useEffect, useState, useRef } from "react";
import { siteConfig } from "@/config/site";
import { useSession } from "@/hooks/use-session";

const copy = {
 fr: {title:"Bienvenue chez CO WORK.CA", action:"Créer un compte", close:"Fermer", detail:"Offre de bienvenue :"},
 en: {title:"Welcome to CO WORK.CA", action:"Create an account", close:"Close", detail:"Welcome offer:"},
 es: {title:"Bienvenido a CO WORK.CA", action:"Crear una cuenta (EN)", close:"Cerrar", detail:"Oferta de bienvenida:"},
};
type Locale=keyof typeof copy;
const KEY="cowork.signup.completed";
export function SignupOffer() {
 const session=useSession();
 const dialog=useRef<HTMLDialogElement>(null);
 const [visible,setVisible]=useState(false);
 const [locale,setLocale]=useState<Locale>("en");
 const offer=import.meta.env.VITE_COWORK_APPROVED_SIGNUP_OFFER as string|undefined;
 // Never advertise a discount or collect registrations before commercial approval.
 useEffect(()=>{
   if(session.status==="authenticated"){
     try{localStorage.setItem(KEY,"true");}catch{}
     setVisible(false);return;
   }
   if(!siteConfig.authEnabled||!offer?.trim()||session.status!=="unauthenticated")return;
   try{
     if(localStorage.getItem(KEY)==="true")return;
     const saved=localStorage.getItem("cowork.help.locale")||navigator.language.split("-")[0].toLowerCase();
     if(saved==="fr"||saved==="en"||saved==="es")setLocale(saved);
   }catch{return;}
   setVisible(true);
 },[session.status,offer]);
 const show=visible&&siteConfig.authEnabled&&Boolean(offer?.trim())&&session.status==="unauthenticated";
 useEffect(()=>{const el=dialog.current;if(show&&el&&!el.open)el.showModal();else if(!show&&el?.open)el.close();},[show]);
 const t=copy[locale];
 return <dialog ref={dialog} lang={locale} aria-label={t.title} onClose={()=>setVisible(false)} className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg border border-border bg-background p-4 text-foreground backdrop:bg-black/50">
   <div className="flex justify-between gap-2"><strong>{t.title}</strong><button type="button" onClick={()=>setVisible(false)}>{t.close}</button></div>
   <div className="my-2 flex gap-2">{(["fr","en","es"] as const).map(l=><button key={l} type="button" aria-pressed={locale===l} onClick={()=>setLocale(l)}>{l.toUpperCase()}</button>)}</div>
   <p>{t.detail} {offer}</p>
   <a className="mt-3 inline-block rounded bg-primary px-3 py-2 text-primary-foreground" href={locale==="fr"?siteConfig.signupFrench:siteConfig.signupEnglish}>{t.action}</a>
 </dialog>;
}
