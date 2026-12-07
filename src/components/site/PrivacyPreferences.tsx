import { useEffect,useState } from "react";
import { CONSENT_KEY } from "@/lib/consent";
import { useT } from "@/i18n/LanguageProvider";
export function PrivacyPreferences(){
 const {lang}=useT();
 const [choice,setChoice]=useState<string|null>(null);
 useEffect(()=>{try{setChoice(localStorage.getItem(CONSENT_KEY));}catch{}},[]);
 const fr=lang==="fr";
 function choose(value:"accepted"|"rejected"){try{localStorage.setItem(CONSENT_KEY,value);setChoice(value);}catch{setChoice(null);}}
 return <section aria-label={fr?"Préférences de confidentialité":"Privacy preferences"} className="border-t border-border p-4 text-sm">
 <p>{fr?"Les mesures d’audience facultatives sont désactivées sans votre accord. Vous pouvez retirer votre consentement ici.":"Optional analytics are disabled without your consent. You can withdraw consent here."}</p>
 <div className="mt-2 flex flex-wrap gap-2">
 <button type="button" aria-pressed={choice==="accepted"} className="rounded border px-3 py-2" onClick={()=>choose("accepted")}>{fr?"Accepter":"Accept"}</button>
 <button type="button" aria-pressed={choice==="rejected"} className="rounded border px-3 py-2" onClick={()=>choose("rejected")}>{fr?"Refuser":"Reject"}</button>
 <a className="p-2 underline" href={fr?"/fr/confidentialite":"/privacy"}>{fr?"Politique de confidentialité":"Privacy policy"}</a>
 </div></section>;
}
