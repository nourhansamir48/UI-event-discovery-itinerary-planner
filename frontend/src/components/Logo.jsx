import { Link } from "react-router-dom";

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="gather. home">
      <span className="logo-mark" aria-hidden="true">
        <i></i>
        <b></b>
      </span>

      <strong>gather.</strong>
    </Link>
  );
}

export default Logo;

