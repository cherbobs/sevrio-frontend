import { useState } from "react";
import "../styles/LoisRSE.scss";

const faqData = [
  {
    question: "Pourquoi surveiller la température entre 19 °C et 25 °C ?",
    answer:
      "Le Code du Travail impose à l’employeur de garantir des conditions de travail sûres et adaptées. Une température trop élevée accroît la fatigue, diminue la concentration et peut présenter des risques sanitaires (canicule). Une température trop basse accroît le risque de troubles musculosquelettiques. Nos capteurs IoT permettent un suivi en temps réel pour déclencher ventilation, climatisation ou télétravail temporaire."
  },
  {
    question: "Quel est le rôle de l’humidité (40–60 %) dans la QVT ?",
    answer:
      "Un air trop sec (<40 %) peut provoquer sécheresse oculaire, irritation respiratoire et favoriser la transmission de virus. Un air trop humide (>60 %) augmente la prolifération de moisissures et bactéries. Le suivi IoT garantit un air équilibré, réduisant les arrêts maladie et améliorant le confort quotidien."
  },
  {
    question: "Pourquoi la pression atmosphérique entre 990 et 1020 hPa est-elle suivie ?",
    answer:
      "Les variations de pression peuvent impacter le bien-être : migraines, fatigue, inconfort pour les personnes sensibles. Les capteurs offrent une donnée objective pour adapter les conditions de travail et anticiper des mesures de prévention."
  },
  {
    question: "Comment ces seuils contribuent-ils au respect des lois RSE ?",
    answer:
      "La loi Climat et Résilience impose une réduction de la consommation énergétique des bâtiments tertiaires. En optimisant chauffage, climatisation et ventilation selon des données fiables (19–25 °C, 40–60 % HR), notre solution IoT aide à réduire la dépense énergétique tout en respectant le confort des salariés."
  },
  {
    question: "Quels liens avec la CSRD et le reporting extra-financier ?",
    answer:
      "La directive CSRD oblige les entreprises à publier des indicateurs sur les conditions de travail et la performance environnementale. Les données collectées par nos capteurs sont exploitables dans ces rapports, offrant des preuves chiffrées et vérifiables."
  },
  {
    question: "Comment notre IoT améliore la Qualité de Vie au Travail (QVT) ?",
    answer:
      "En maintenant une ambiance thermique et hygrométrique optimale, le projet contribue à réduire l’inconfort, les migraines, la fatigue et les maladies liées à un environnement intérieur inadéquat. Cela favorise l’efficacité et la satisfaction des collaborateurs."
  },
  {
    question: "Quel lien avec le télétravail et la flexibilité ?",
    answer:
      "En cas de dépassement des seuils (ex. canicule), l’employeur peut proposer du télétravail temporaire. Notre IoT fournit des preuves objectives justifiant ces décisions, conciliant santé des employés et continuité d’activité."
  },
  {
    question: "Quels bénéfices environnementaux ?",
    answer:
      "Optimiser la ventilation et le chauffage en fonction de données réelles évite les gaspillages énergétiques. Cela contribue directement à la réduction de l’empreinte carbone, un pilier central des engagements RSE."
  }
];

const Lois_RSE = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleQuestion = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="lois-rse-page">
      <h1>Lois & RSE appliquées à l’IoT</h1>
      <p className="intro">
        Notre projet IoT ne se limite pas à la collecte de données. Il répond à des enjeux sociaux,
        environnementaux et réglementaires concrets. Voici une FAQ reliant nos seuils de suivi aux
        obligations RSE et aux conditions de travail.
      </p>

      <div className="faq-container">
        {faqData.map((item, index) => (
          <div key={index} className={`faq-item ${activeIndex === index ? "active" : ""}`}>
            <button className="faq-question" onClick={() => toggleQuestion(index)}>
              {item.question}
              <span className="faq-icon">{activeIndex === index ? "−" : "+"}</span>
            </button>
            <div className="faq-answer">{item.answer}</div>
          </div>
        ))}
      </div>

      <div className="rse-summary">
        <h2>En résumé</h2>
        <ul>
          <li>✔ Respect des seuils légaux (Code du Travail, QVT)</li>
          <li>✔ Réduction des consommations énergétiques (loi Climat)</li>
          <li>✔ Données exploitables pour le reporting RSE (CSRD)</li>
          <li>✔ Amélioration de la santé et du bien-être au travail</li>
        </ul>
      </div>
    </div>
  );
};

export default Lois_RSE;
