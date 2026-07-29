import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import AppLayout from "../../components/AppLayout";
import { Bar } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
} from "chart.js";
import '../../App.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

function Dashboard() {
    const role = localStorage.getItem("role");

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadDashboard = async () => {
        setLoading(true);
        try {
            const response = await api.get("/dashboard");
            setDashboard(response.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const d = dashboard || {
        employeeCount: 0,
        attendanceCount: 0,
        leaveCount: 0,
        holidayCount: 0,
        pendingLeaveCount: 0,
    };

    const cards = [
        {
            key: "employeeCount",
            label: "Employees",
            icon: "bi-people-fill",
            tone: "navy",
            show: role === "Admin",
            to: "/employee",
        },
        {
            key: "attendanceCount",
            label: "Present Today",
            icon: "bi-calendar2-check-fill",
            tone: "blue",
            show: true,
            to: "/attendance",
        },
        {
            key: "leaveCount",
            label: "Pending Leave",
            icon: "bi-file-earmark-text-fill",
            tone: "amber",
            show: true,
            to: "/leave",
        },
        {
            key: "holidayCount",
            label: "Holidays",
            icon: "bi-calendar2-heart-fill",
            tone: "green",
            show: role === "Admin",
            to: "/holiday",
        },
    ].filter((c) => c.show);

    const chartData = {
        labels: cards.map((c) => c.label),
        datasets: [
            {
                label: "Count",
                data: cards.map((c) => d[c.key]),
                backgroundColor: ["#1e3358", "#2f6fed", "#b45309", "#15803d"].slice(
                    0,
                    cards.length
                ),
                borderRadius: 6,
                maxBarThickness: 46,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    precision: 0,
                },
                grid: {
                    color: "#eef2f6",
                },
            },
            x: {
                grid: {
                    display: false,
                },
            },
        },
    };

    return (
        <AppLayout
            title="Dashboard"
            subtitle={`Signed in as ${
                role === "Admin" ? "Administrator" : "Employee"
            }`}
        >
            {loading ? (
                <div className="loading-block">
                    <span className="spinner-dot"></span>
                    Loading dashboard...
                </div>
            ) : (
                <>
                    <div className="kpi-grid">
                        {cards.map((c) => (
                            <Link
                                key={c.key}
                                to={c.to}
                                className="kpi-card text-decoration-none"
                            >
                                <div className="position-relative">

                                    <div className={`kpi-icon ${c.tone}`}>
                                        <i className={`bi ${c.icon}`}></i>
                                    </div>

                                    {role === "Admin" &&
                                        c.key === "leaveCount" &&
                                        d.pendingLeaveCount > 0 && (
                                            <span className="notification-badge">
                                                {d.pendingLeaveCount}
                                            </span>
                                        )}

                                </div>

                                <div>
                                    <div className="kpi-label">{c.label}</div>
                                    <div className="kpi-value">{d[c.key]}</div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <div className="row g-4">

                        <div className="col-lg-8">
                            <div className="surface surface-pad">
                                <div className="section-title">
                                    System overview
                                </div>

                                <div className="section-sub">
                                    A quick snapshot of records across the system.
                                </div>

                                <div style={{ height: "260px" }}>
                                    <Bar
                                        data={chartData}
                                        options={chartOptions}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-4">
                            <div className="surface surface-pad h-100">

                                <div className="section-title">
                                    Quick actions
                                </div>

                                <div className="section-sub">
                                    Jump to the tools you use most.
                                </div>

                                <div className="d-grid gap-2">

                                    <Link
                                        to="/attendance"
                                        className="btn btn-outline-primary text-start"
                                    >
                                        <i className="bi bi-calendar2-check-fill me-2"></i>
                                        Mark today's attendance
                                    </Link>

                                    <Link
                                        to="/leave"
                                        className="btn btn-outline-primary text-start"
                                    >
                                        <i className="bi bi-file-earmark-text-fill me-2"></i>

                                        {role === "Admin"
                                            ? "Review leave requests"
                                            : "Apply for leave"}
                                    </Link>

                                    <Link
                                        to="/salary"
                                        className="btn btn-outline-primary text-start"
                                    >
                                        <i className="bi bi-cash-coin me-2"></i>

                                        {role === "Admin"
                                            ? "Run payroll"
                                            : "View my salary"}
                                    </Link>

                                    {role === "Admin" && (
                                        <Link
                                            to="/employee"
                                            className="btn btn-outline-primary text-start"
                                        >
                                            <i className="bi bi-person-plus-fill me-2"></i>
                                            Add an employee
                                        </Link>
                                    )}

                                </div>

                            </div>
                        </div>

                    </div>
                </>
            )}
        </AppLayout>
    );
}

export default Dashboard;