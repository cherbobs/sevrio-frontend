import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/LoisRSE.scss";

interface Regulation {
  id: number;
  question: string;
  answer: string;
}

interface RegulationApi {
  id: number;
  title: string;
  content: string;
}

const Lois_RSE = () => {
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleQuestion = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  useEffect(() => {
    const fetchRegulations = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get<RegulationApi[]>(
          `${import.meta.env.VITE_API_URL}/regulations`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const formatted: Regulation[] = res.data.map((r) => ({
          id: r.id,
          question: r.title,
          answer: r.content,
        }));

        setRegulations(formatted);
      } catch (err) {
        console.error("Erreur lors du chargement des lois RSE:", err);
      }
    };

    fetchRegulations();
  }, []);

  return (
    <div className="lois-rse-page">
      <h1>Lois & RSE appliquées à l’IoT</h1>
      <p className="intro">
        Notre projet IoT ne se limite pas à la collecte de données. Il répond à des enjeux sociaux,
        environnementaux et réglementaires concrets. Voici une FAQ reliant nos seuils de suivi aux
        obligations RSE et aux conditions de travail.
      </p>

      <div className="faq-container">
        {regulations.map((item, index) => (
          <div key={item.id} className={`faq-item ${activeIndex === index ? "active" : ""}`}>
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
