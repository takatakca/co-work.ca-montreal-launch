import { useEffect, useState } from "react";
export type PreferredLocale = "fr" | "en" | "es";
export function usePreferredLocale(fallback: PreferredLocale = "en") {
 const [locale,setLocale]=useState<PreferredLocale>(fallback);
 useEffect(()=>{
   const refresh=()=>{try{const value=localStorage.getItem("cowork.preferred.locale")||navigator.language.toLowerCase().split("-")[0];setLocale(value==="fr"||value==="en"||value==="es"?value:fallback);}catch{setLocale(fallback);}};
   refresh();window.addEventListener("cowork:locale",refresh);window.addEventListener("storage",refresh);
   return ()=>{window.removeEventListener("cowork:locale",refresh);window.removeEventListener("storage",refresh);};
 },[fallback]);
 return locale;
}
