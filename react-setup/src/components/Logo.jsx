import "../styles/Logo.css";

function Logo() {
  return (
    <a href="/" className="logo" aria-label="gather. home">
      <span className="logo-mark" aria-hidden="true">
        <i></i>
        <b></b>
      </span>

      <strong>gather.</strong>
    </a>
  );
}

export default Logo;
