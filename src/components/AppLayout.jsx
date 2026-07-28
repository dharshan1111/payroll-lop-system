import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const NAV_SECTIONS = [
    {
        label: "Overview",
        items: [
            { to: "/dashboard", icon: "bi-grid-1x2-fill", label: "Dashboard", roles: ["Admin", "User"] },
        ],
    },
    {
        label: "Workforce",
        items: [
            { to: "/employee", icon: "bi-people-fill", label: "Employees", roles: ["Admin"] },
            { to: "/attendance", icon: "bi-calendar2-check-fill", label: "Attendance", roles: ["Admin", "User"] },
            { to: "/attendance-report", icon: "bi-bar-chart-line-fill", label: "Attendance Report", roles: ["Admin"] },
        ],
    },
    {
        label: "Time off",
        items: [
            { to: "/leave", icon: "bi-file-earmark-text-fill", label: "Leave", roles: ["Admin", "User"] },
            { to: "/leave-report", icon: "bi-clipboard-data-fill", label: "Leave Report", roles: ["Admin"] },
            { to: "/holiday", icon: "bi-calendar2-heart-fill", label: "Holidays", roles: ["Admin", "User"] },
        ],
    },
    {
        label: "Payroll",
        items: [
            { to: "/salary", icon: "bi-cash-coin", label: "Salary", roles: ["Admin", "User"] },
            { to: "/salary-report", icon: "bi-graph-up-arrow", label: "Salary Report", roles: ["Admin"] },
        ],
    },
];

function initialsFrom(email) {
    if (!email) return "?";
    const namePart = email.split("@")[0];
    const parts = namePart.split(/[._-]/).filter(Boolean);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return namePart.slice(0, 2).toUpperCase();
}

export default function AppLayout({ title, subtitle, actions, children }) {
    const location = useLocation();
    const navigate = useNavigate();
    const role = localStorage.getItem("role");
    const email = localStorage.getItem("email");

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [clock, setClock] = useState(new Date());
    const [prevPath, setPrevPath] = useState(location.pathname);

    if (location.pathname !== prevPath) {
        setPrevPath(location.pathname);
        if (sidebarOpen) {
            setSidebarOpen(false);
        }
    }

    useEffect(() => {
        const timer = setInterval(() => setClock(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("email");
        navigate("/login");
    };

    return (
        <div className="app-shell">
            <div
                className={`sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
                onClick={() => setSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
                <div className="sidebar-brand">
                    <div className="sidebar-brand-mark">LOP</div>
                    <div className="sidebar-brand-text">
                        <div className="title">Payroll Console</div>
                        <div className="subtitle">LOP System</div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    {NAV_SECTIONS.map((section) => {
                        const visibleItems = section.items.filter((item) =>
                            item.roles.includes(role)
                        );
                        if (visibleItems.length === 0) return null;

                        return (
                            <div key={section.label}>
                                <div className="sidebar-group-label">{section.label}</div>
                                {visibleItems.map((item) => (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        className={`sidebar-link ${
                                            location.pathname === item.to ? "active" : ""
                                        }`}
                                    >
                                        <i className={`bi ${item.icon}`}></i>
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        );
                    })}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-user-avatar">{initialsFrom(email)}</div>
                        <div>
                            <div className="sidebar-user-email">{email || "—"}</div>
                            <div className="sidebar-user-role">{role}</div>
                        </div>
                    </div>
                    <button className="sidebar-logout" onClick={logout}>
                        <i className="bi bi-box-arrow-right"></i>
                        Log out
                    </button>
                </div>
            </aside>

            <div className="app-main">
                <header className="topbar">
                    <div className="d-flex align-items-center gap-3">
                        <button
                            className="sidebar-toggle"
                            onClick={() => setSidebarOpen((v) => !v)}
                        >
                            <i className="bi bi-list"></i>
                        </button>
                        <div>
                            <p className="topbar-title">{title}</p>
                            {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
                        </div>
                    </div>

                    <div className="topbar-right">
                        {actions}
                        <span className="topbar-clock d-none d-md-inline-flex align-items-center gap-2">
                            <i className="bi bi-clock"></i>
                            {clock.toLocaleTimeString()}
                        </span>
                    </div>
                </header>

                <main className="app-content">{children}</main>
            </div>
        </div>
    );
}