// Reusable body content for static legal/info pages, EN + FR.
import type { ReactNode } from "react";
import type { Lang } from "@/i18n/translations";
import type { StaticPage } from "@/data/site-pages";

type Body = (lang: Lang) => ReactNode;

export const staticBodies: Record<StaticPage["key"], Body> = {
  about: (lang) =>
    lang === "fr" ? (
      <>
        <h2>Notre mission</h2>
        <p>
          CO WORK.CA exploite des espaces de coworking et bureaux flexibles dans le centre
          de Montréal — au Centre-ville Sainte-Catherine, dans le Vieux-Montréal et à
          Place Ville-Marie. Notre mission est simple&nbsp;: offrir aux pigistes,
          fondateurs et équipes en croissance des espaces de travail bien conçus, sans
          baux interminables.
        </p>
        <h2>Pour qui</h2>
        <p>
          Que vous ayez besoin d'un poste pour la journée ou d'une suite complète pour
          votre équipe, nos emplacements à Montréal regroupent tout au même endroit&nbsp;:
          bureaux privés, postes dédiés, salles de réunion et adresses d'affaires.
        </p>
        <h2>Bilingue par défaut</h2>
        <p>
          Notre équipe et nos espaces sont bilingues. Tout est offert en français et en
          anglais, du contrat à l'accueil.
        </p>
      </>
    ) : (
      <>
        <h2>Our mission</h2>
        <p>
          CO WORK.CA operates coworking and flexible office spaces in central
          Montreal — Downtown Sainte-Catherine, Old Montreal, and Place Ville-Marie.
          Our mission is simple: give freelancers, founders, and growing teams
          well-designed workspaces without long leases.
        </p>
        <h2>Who we serve</h2>
        <p>
          From a desk for the day to a full team suite, our Montreal locations bring
          private offices, dedicated desks, meeting rooms, and business addresses
          together under one roof.
        </p>
        <h2>Bilingual by default</h2>
        <p>
          Our team and our spaces are bilingual. Everything is available in French and
          English, from your contract to the front desk.
        </p>
      </>
    ),

  contact: (lang) =>
    lang === "fr" ? (
      <>
        <h2>Joindre notre équipe</h2>
        <p>
          Utilisez le formulaire en ligne pour transmettre votre demande à notre équipe.
        </p>
        <p>
          <a href="/fr/espace-coworking/montreal-qc#lead">Demander des options d'espace →</a>
        </p>
        <h2>Demandes générales</h2>
        <p>
          Pour les partenariats, la presse ou les questions générales, utilisez
          le <a href="/fr/espace-coworking/montreal-qc?request=general#lead">formulaire de demande en ligne</a>.
        </p>
        <h2>Emplacements</h2>
        <p>
          Les options et disponibilités des espaces de travail doivent être vérifiées
          avant toute confirmation de visite ou de réservation.
        </p>
      </>
    ) : (
      <>
        <h2>Reach our team</h2>
        <p>
          Use the online request form to send your inquiry to our team.
        </p>
        <p>
          <a href="/coworking-space/montreal-qc#lead">Request workspace options →</a>
        </p>
        <h2>General inquiries</h2>
        <p>
          For partnerships, press, or general questions, use the
          <a href="/coworking-space/montreal-qc?request=general#lead"> online request form</a>.
        </p>
        <h2>Locations</h2>
        <p>
          Workspace locations and availability must be independently confirmed
          before any tour or booking is arranged.
        </p>
      </>
    ),

  privacy: (lang) =>
    lang === "fr" ? (
      <>
        <p>
          La présente politique explique comment CO WORK.CA recueille et utilise les
          renseignements personnels fournis via ce site.
        </p>
        <h2>Ce que nous recueillons</h2>
        <ul>
          <li>Coordonnées que vous nous soumettez (nom, courriel, téléphone, entreprise).</li>
          <li>Informations sur votre demande d'espace (intérêt, taille d'équipe, quartier).</li>
          <li>Données d'utilisation anonymisées pour améliorer le site.</li>
        </ul>
        <h2>Comment nous l'utilisons</h2>
        <ul>
          <li>Répondre à votre demande d'information ou de visite.</li>
          <li>Vous proposer des options d'espace pertinentes.</li>
          <li>Améliorer le site et nos communications.</li>
        </ul>
        <h2>Responsable de la protection des renseignements personnels</h2>
        <p>Le nom et les coordonnées de la personne responsable seront publiés avant l'activation de toute collecte de renseignements personnels. Cette version d'aperçu n'accepte aucune demande : les formulaires et les comptes sont désactivés.</p>
        <h2>Témoins et préférences</h2>
        <p>Les événements analytiques facultatifs du site sont désactivés sans consentement. Vous pouvez accepter, refuser ou retirer votre consentement dans les préférences de confidentialité au bas de cette page.</p>
        <h2>Vos droits</h2>
        <p>
          Le service sécurisé de demandes d'accès, de rectification et de suppression n'est pas encore activé.
          Les modalités et le canal de traitement seront publiés avant l'activation de la collecte.
          Ne transmettez aucun renseignement personnel ni document d'identité pendant cette version d'aperçu.
          Vous pouvez consulter la <a href="/fr/espace-coworking/montreal-qc?request=privacy#lead">rubrique de demandes de confidentialité</a> (navigation uniquement ; aucune demande ne peut être envoyée actuellement).
        </p>
      </>
    ) : (
      <>
        <p>
          This policy explains how CO WORK.CA collects and uses personal information
          submitted through this website.
        </p>
        <h2>What we collect</h2>
        <ul>
          <li>Contact details you submit (name, email, phone, company).</li>
          <li>Workspace request details (interest, team size, neighborhood).</li>
          <li>Anonymous usage data to improve the site.</li>
        </ul>
        <h2>How we use it</h2>
        <ul>
          <li>Reply to your workspace request or tour booking.</li>
          <li>Send you relevant workspace options.</li>
          <li>Improve the site and our communications.</li>
        </ul>
        <h2>Privacy officer</h2>
        <p>The privacy officer's name and contact details will be published before personal-information collection is enabled. This preview does not accept inquiries; forms and accounts are disabled.</p>
        <h2>Cookies and preferences</h2>
        <p>Optional website analytics events are disabled without consent. You may accept, refuse or withdraw consent in the privacy preferences at the bottom of this page.</p>
        <h2>Your rights</h2>
        <p>
          The secure process for access, correction, and deletion requests is not yet enabled.
          Its procedures and contact channel will be published before data collection is activated.
          Do not submit personal information or identity documents during this preview.
          You can view the <a href="/coworking-space/montreal-qc?request=privacy#lead">privacy request section</a> (navigation only; requests cannot currently be submitted).
        </p>
      </>
    ),

  terms: (lang) =>
    lang === "fr" ? (
      <>
        <p>
          Ces conditions s'appliquent à votre utilisation du site CO WORK.CA et de tout
          formulaire de demande qui s'y trouve.
        </p>
        <h2>Contenu informatif</h2>
        <p>
          Les tarifs, options et disponibilités présentés sont fournis à titre indicatif
          et confirmés par notre équipe avant tout engagement.
        </p>
        <h2>Demandes d'espace</h2>
        <p>
          Soumettre un formulaire de demande ne constitue pas une réservation ni un
          contrat. Toute réservation ou adhésion est régie par un contrat distinct.
        </p>
        <h2>Propriété intellectuelle</h2>
        <p>
          La marque CO WORK.CA, le logo, la mise en page et le contenu du site
          appartiennent à CO WORK.CA. Aucune autre marque tierce n'est implicite.
        </p>
      </>
    ) : (
      <>
        <p>
          These terms apply to your use of the CO WORK.CA website and any request
          forms it offers.
        </p>
        <h2>Informational content</h2>
        <p>
          Prices, options, and availability shown here are indicative and confirmed by
          our team before any commitment.
        </p>
        <h2>Workspace requests</h2>
        <p>
          Submitting a request form is not a reservation or contract. Any booking or
          membership is governed by a separate agreement.
        </p>
        <h2>Intellectual property</h2>
        <p>
          The CO WORK.CA brand, logo, layout, and site content belong to CO WORK.CA.
          No third-party trademarks are implied.
        </p>
      </>
    ),

  accessibility: (lang) =>
    lang === "fr" ? (
      <>
        <p>
          CO WORK.CA s'engage à offrir un site et des espaces de travail accessibles
          au plus grand nombre.
        </p>
        <h2>Site web</h2>
        <ul>
          <li>Navigation au clavier et structure de page sémantique.</li>
          <li>Contrastes de couleurs respectant les recommandations WCAG&nbsp;AA.</li>
          <li>Étiquettes ARIA sur les contrôles interactifs et les formulaires.</li>
        </ul>
        <h2>Nos espaces</h2>
        <p>
          Les caractéristiques d'accessibilité physique varient selon les espaces
          et doivent être vérifiées avant toute visite. Précisez vos besoins.
        </p>
        <h2>Signaler un obstacle</h2>
        <p>
          Vous rencontrez un obstacle&nbsp;? Signalez-le au moyen de notre
          <a href="/fr/espace-coworking/montreal-qc?request=accessibility#lead"> formulaire de soutien en accessibilité</a>.
        </p>
      </>
    ) : (
      <>
        <p>
          CO WORK.CA is committed to a website and workspaces that are accessible to
          as many people as possible.
        </p>
        <h2>Website</h2>
        <ul>
          <li>Keyboard navigation and semantic page structure.</li>
          <li>Color contrast targeting WCAG&nbsp;AA recommendations.</li>
          <li>ARIA labels on interactive controls and forms.</li>
        </ul>
        <h2>Our spaces</h2>
        <p>
          Physical accessibility features vary by workspace and must be
          independently verified before a visit. Tell us your requirements.
        </p>
        <h2>Report a barrier</h2>
        <p>
          Run into a barrier? Report it using our
          <a href="/coworking-space/montreal-qc?request=accessibility#lead"> accessibility support request form</a>.
        </p>
      </>
    ),

  login: (lang) =>
    lang === "fr" ? (
      <>
        <p>
          L'espace membre est en préparation. La connexion sera disponible lorsque
          nous activerons les réservations en ligne pour les membres CO WORK.CA.
        </p>
        <h2>En attendant</h2>
        <p>
          Pour toute question relative à votre adhésion, à votre bureau privé ou à
          vos crédits de salle de réunion, contactez directement votre équipe locale.
        </p>
        <p>
          <a href="/fr/contact">Nous joindre →</a>
        </p>
      </>
    ) : (
      <>
        <p>
          The member portal is on the way. Sign-in will go live once we open online
          bookings for CO WORK.CA members.
        </p>
        <h2>In the meantime</h2>
        <p>
          For anything about your membership, private office, or meeting-room
          credits, reach out directly to your location team.
        </p>
        <p>
          <a href="/contact">Contact us →</a>
        </p>
      </>
    ),
};
