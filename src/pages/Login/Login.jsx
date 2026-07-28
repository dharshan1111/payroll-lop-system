import { useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../context/ToastContext";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const toast = useToast();

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!email || !password) {
            toast.warning("Enter both email and password");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email: email,
                pass: password,
            });

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("role", response.data.role);
            localStorage.setItem("email", response.data.email);

            toast.success("Welcome back!");
            navigate("/dashboard");
        } catch {
            toast.error("Invalid email or password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-screen">
            <div className="auth-visual d-none d-md-flex">
                <div className="auth-visual-brand">
                    <div className="sidebar-brand-mark">LOP</div>
                    <div>
                        <div className="fw-bold text-white">Payroll Console</div>
                        <div className="subtitle" style={{ color: "#8ea2c2", fontSize: 11.5 }}>
                            LOSS OF PAY SYSTEM
                        </div>
                    </div>
                </div>

                <div className="auth-visual-copy">
                    <h1>Attendance, leave and payroll — reconciled automatically.</h1>
                    <p>
                        Track check-ins, review leave requests, and generate
                        accurate loss-of-pay salary calculations for every
                        employee, every month, without a spreadsheet in sight.
                    </p>
                </div>

                <div className="auth-visual-stats">
                    <div>
                        <div className="stat-num">01</div>
                        <div className="stat-label">Mark attendance</div>
                    </div>
                    <div>
                        <div className="stat-num">02</div>
                        <div className="stat-label">Review leave</div>
                    </div>
                    <div>
                        <div className="stat-num">03</div>
                        <div className="stat-label">Run payroll</div>
                    </div>
                </div>
            </div>

            <div className="auth-form-side">
                <div className="auth-card">
                    <div className="d-md-none text-center mb-4">
                        <div
                            className="sidebar-brand-mark mx-auto mb-2"
                            style={{ background: "linear-gradient(135deg,#2f6fed,#5b8ef8)" }}
                        >
                            LOP
                        </div>
                        <div className="fw-bold">Payroll Console</div>
                    </div>

                    <h3>Sign in</h3>
                    <p className="lede">Enter your work email and password to continue.</p>

                    <form onSubmit={handleLogin}>
                        <div className="mb-3">
                            <label className="form-label">Email address</label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="bi bi-envelope"></i>
                                </span>
                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder="you@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="form-label">Password</label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="bi bi-lock"></i>
                                </span>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-control"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    className="input-group-text"
                                    style={{ cursor: "pointer" }}
                                    onClick={() => setShowPassword((v) => !v)}
                                >
                                    <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-100 py-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm me-2"
                                        role="status"
                                    ></span>
                                    Signing in…
                                </>
                            ) : (
                                "Sign in"
                            )}
                        </button>
                    </form>

                    <p className="text-center text-muted mt-4" style={{ fontSize: 12.5 }}>
                        Access is provisioned by your administrator. Contact HR
                        if you need an account.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
