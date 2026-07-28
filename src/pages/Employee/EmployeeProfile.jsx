import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import AppLayout from "../../components/AppLayout";
import { useToast } from "../../context/ToastContext";

function initials(name) {
    if (!name) return "?";
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : name.slice(0, 2).toUpperCase();
}

function EmployeeProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();

    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadEmployee = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/auth/employee/${id}`);
            setEmployee(response.data);
        } catch (error) {
            console.log(error);
            toast.error("Unable to load employee details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadEmployee();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    return (
        <AppLayout title="Employee Profile" subtitle={`Employee #${id}`}>
            <button className="btn btn-light mb-3" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left me-2"></i>
                Back
            </button>

            {loading ? (
                <div className="loading-block">
                    <span className="spinner-dot"></span> Loading profile…
                </div>
            ) : !employee ? (
                <div className="surface surface-pad">
                    <div className="empty-state">
                        <i className="bi bi-person-x"></i>
                        <div className="empty-title">Employee not found</div>
                    </div>
                </div>
            ) : (
                <div className="surface" style={{ maxWidth: 720 }}>
                    <div
                        className="d-flex align-items-center gap-3 p-4"
                        style={{ borderBottom: "1px solid var(--slate-100)" }}
                    >
                        <div
                            className="sidebar-user-avatar"
                            style={{
                                width: 56,
                                height: 56,
                                fontSize: 20,
                                background: "var(--navy-800)",
                            }}
                        >
                            {initials(employee.name)}
                        </div>
                        <div>
                            <h4 className="mb-1">{employee.name}</h4>
                            <span className={`pill ${employee.role === "Admin" ? "pill-info" : "pill-neutral"}`}>
                                {employee.role}
                            </span>
                        </div>
                    </div>

                    <div className="p-4">
                        <div className="row g-4">
                            <div className="col-md-6">
                                <div className="kpi-label mb-1">Employee ID</div>
                                <div className="fw-semibold">#{employee.id}</div>
                            </div>

                            <div className="col-md-6">
                                <div className="kpi-label mb-1">Email</div>
                                <div className="fw-semibold">{employee.email}</div>
                            </div>

                            <div className="col-md-6">
                                <div className="kpi-label mb-1">Department</div>
                                <div className="fw-semibold">{employee.department}</div>
                            </div>

                            <div className="col-md-6">
                                <div className="kpi-label mb-1">Monthly Salary</div>
                                <div className="fw-semibold num">
                                    ₹ {Number(employee.salary).toLocaleString("en-IN")}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

export default EmployeeProfile;
