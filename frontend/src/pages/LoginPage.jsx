import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import Input from "../components/Input";
import Button from "../components/Button";
import { useAuth, DEMO_USER } from "../context/AuthContext";function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (email.trim() === "") newErrors.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      newErrors.email = "Please enter a valid email.";
    if (password === "") newErrors.password = "Password is required.";
    if (Object.keys(newErrors).length > 0) return setErrors(newErrors);
    const result = login(email, password);
    if (!result.ok) return setErrors({ form: result.error });
    navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
  }
  return (
    <AuthLayout image="https://images.unsplash.com/photo-1560930950-5cc20e80e392?auto=format&fit=crop&w=1200&q=88">
      <form className="auth-box" onSubmit={handleSubmit} noValidate>
        <span className="kicker">WELCOME BACK</span>
        <h1>Good to see you again.</h1>
        <p>Sign in to continue planning moments worth remembering.</p>
        {location.state?.from && !errors.form && (
          <p role="status">Please log in to access that page.</p>
        )}
        {errors.form && (
          <p className="input-error" role="alert">
            {errors.form}
          </p>
        )}        <Input
          className="my-4"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Input
          className="my-4"
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <p className="switch">
          Demo account: {DEMO_USER.email} / {DEMO_USER.password}
        </p>
        <div className="auth-options">
          <label>
            <input type="checkbox" /> Remember me
          </label>
          <button type="button">Forgot password?</button>
        </div>
        <Button type="submit" className="w-full">
          Log in
        </Button>
        <div className="divider">
          <span>or continue with</span>
        </div>
        <Button variant="outline" className="w-full">
          <b className="google">G</b> Google
        </Button>
        <p className="switch">
          Don’t have an account? <Link to="/register">Create one</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
export default LoginPage;
