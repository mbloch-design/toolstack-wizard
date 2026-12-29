import { Link } from "@/lib/routerLinks";

export default function EarthStudioAlternativeGuide({ lang }: { lang: "fr" | "en" }) {
  const fr = lang === "fr";
  return (
    <div className="td-analysis-paragraph">
      <h3 className="td-subtitle">{fr ? "Choisir selon le plan à livrer" : "Choose by the shot you need to deliver"}</h3>
      <p>{fr
        ? "Pour un survol photographique prêt à animer, Earth Studio est gratuit mais il faut obtenir l'accès. Les règles Google excluent les films promotionnels et publicités. Certains usages documentaires, éducatifs ou de divertissement, même monétisés, sont possibles sous conditions et avec les crédits visibles."
        : "For ready-to-animate photographic flythroughs, Earth Studio is free but access must be requested. Google's guidelines exclude promotional films and advertising. Certain documentary, educational or entertainment uses, including some monetized work, are permitted subject to the rules and visible credit."}</p>
      <p><Link to={`/${lang}/tool/blender`}>Blender</Link> {fr
        ? ": pour un film rendu, avec contrôle du terrain, de la caméra et du style. Logiciel gratuit, mais préparation des données, textures et terrain plus longue ; leurs droits doivent être vérifiés séparément."
        : ": for rendered films with control over terrain, camera and style. Free software, but you need to prepare terrain, data and textures and verify their rights separately."}</p>
      <p><Link to={`/${lang}/tool/mapbox`}>Mapbox</Link> {fr
        ? ": pour une carte ou un globe interactif, stylisé et intégré à une application. Nécessite une intégration technique ; tarification selon les services et l'usage, et conditions d'utilisation des cartes à contrôler. Ce n'est pas un export vidéo prêt à l'emploi."
        : ": for a styled, interactive map or globe inside an application. Requires technical integration; pricing depends on services and usage, and map usage terms need checking. It is not a turnkey video exporter."}</p>
      <p>{fr ? "Avant de commencer : " : "Before starting: "}
        <a href="https://about.google/brand-resource-center/products-and-services/geo-guidelines/#google-earth" target="_blank" rel="noopener noreferrer">{fr ? "règles Google" : "Google imagery guidelines"}</a>
        {" · "}<a href="https://earth.google.com/studio/docs/attribution/" target="_blank" rel="noopener noreferrer">{fr ? "crédits Earth Studio" : "Earth Studio attribution"}</a>
        {" · "}<a href="https://www.blender.org/about/license/" target="_blank" rel="noopener noreferrer">{fr ? "licence Blender" : "Blender license"}</a>
        {" · "}<a href="https://www.mapbox.com/pricing" target="_blank" rel="noopener noreferrer">{fr ? "tarifs Mapbox" : "Mapbox pricing"}</a>
      </p>
    </div>
  );
}
