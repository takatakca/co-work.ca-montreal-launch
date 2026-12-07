import { useEffect,useState } from "react";
import { CONSENT_KEY } from "@/lib/consent";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { useT } from "@/i18n/LanguageProvider";
export function PrivacyPreferences(){
 const {lang}=useT();
 const [choice,setChoice]=useState<string|null>(null);
 useEffect(()=>{try{setChoice(localStorage.getItem(CONSENT_KEY));}catch{}},[]);
 const fr=lang==="fr";
 const es=usePreferredLocale(lang)==="es";
 function choose(value:"accepted"|"rejected"){try{localStorage.setItem(CONSENT_KEY,value);setChoice(value);}catch{setChoice(null);}}
 return <section aria-label={es?"Preferencias de privacidad":fr?"Préférences de confidentialité":"Privacy preferences"} className="border-t border-border p-4 text-sm">
 <p>{es?"Las estadísticas opcionales están desactivadas sin tu consentimiento. Puedes retirarlo aquí.":fr?"Les mesures d’audience facultatives sont désactivées sans votre accord. Vous pouvez retirer votre consentement ici.":"Optional analytics are disabled without your consent. You can withdraw consent here."}</p>
 <div className="mt-2 flex flex-wrap gap-2">
 <button type="button" aria-pressed={choice==="accepted"} className="rounded border px-3 py-2" onClick={()=>choose("accepted")}>{es?"Aceptar":fr?"Accepter":"Accept"}</button>
 <button type="button" aria-pressed={choice==="rejected"} className="rounded border px-3 py-2" onClick={()=>choose("rejected")}>{es?"Rechazar":fr?"Refuser":"Reject"}</button>
 <a className="p-2 underline" href={fr?"/fr/confidentialite":"/privacy"}>{es?"Política de privacidad (FR/EN)":fr?"Politique de confidentialité":"Privacy policy"}</a>
 </div></section>;
}
