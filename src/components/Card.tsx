import '../styles/Card.scss'

const Card = ({ title }: { title: string }) => {
  return (
    <div className="card">
      <h3 className="card__title">{title}</h3>
    </div>
  );
};

export default Card;


