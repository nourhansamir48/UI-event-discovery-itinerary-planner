import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import Input from "../components/Input";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }
  function handleSubmit(e) {
    e.preventDefault();
    const result = register(form.name, form.email, form.password);
    if (!result.ok) return setErrors(result.errors);
    navigate("/dashboard", { replace: true });
  }
  return (
    <AuthLayout image="https://images.unsplash.com/photo-1603787935137-58167f55336f?auto=format&fit=crop&w=1200&q=88">
      <form className="auth-box" onSubmit={handleSubmit} noValidate>
        <span className="kicker">JOIN THE COMMUNITY</span>
        <h1>Create your account.</h1>
        <p>Start discovering events and building itineraries you’ll love.</p>
        <Input
          className="my-4"
          label="Full name"
          name="name"
          placeholder="Sarah Johnson"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />
        <Input
          className="my-4"
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <Input
          className="my-4"
          label="Password"
          name="password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" className="w-full">
          Create account
        </Button>
        <div className="divider">
          <span>or continue with</span>
        </div>
        <Button variant="outline" className="w-full">
          <b className="google">G</b> Google
        </Button>
        <p className="switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
export default RegisterPage;
