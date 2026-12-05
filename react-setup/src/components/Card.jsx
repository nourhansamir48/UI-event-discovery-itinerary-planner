import "../styles/Card.css";

function Card({ children, title, className = "" }) {
  return (
    <div className={`shared-card ${className}`}>
      {title && <h2 className="card-title">{title}</h2>}

      {children}
    </div>
  );
}

export default Card;
