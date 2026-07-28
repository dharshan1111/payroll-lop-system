import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AppLayout from "../../components/AppLayout";
import { useToast } from "../../context/ToastContext";

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

function statusPill(status) {
    const s = (status || "").toLowerCase();
    if (s === "present") return "pill-success";
    if (s === "warning") return "pill-warning";
    if (s === "late") return "pill-info";
    if (s === "half day") return "pill-danger";
    return "pill-neutral";
}

function AttendanceReport() {
    const [attendance, setAttendance] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [dateFilter, setDateFilter] = useState("");
    const toast = useToast();

    const loadAttendance = async () => {
        setLoading(true);
        try {
            const response = await api.get("/attendance/all");
            setAttendance(
                [...response.data].sort((a, b) => (a.date < b.date ? 1 : -1))
            );
        } catch (error) {
            console.log(error);
            toast.error("Unable to load attendance records");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadAttendance();
    }, []);

    const filtered = useMemo(
        () =>
            attendance.filter((att) => {
                const matchesSearch = att.employee?.name
                    ?.toLowerCase()
                    .includes(search.toLowerCase());

                if (dateFilter) {
                    return att.date === dateFilter && matchesSearch;
                }

                const d = new Date(att.date);
                const matchesMonth = d.getMonth() + 1 === month && d.getFullYear() === year;
                return matchesMonth && matchesSearch;
            }),
        [attendance, search, month, year, dateFilter]
    );

    const presentCount = filtered.filter((a) => a.status?.toLowerCase() === "present").length;
    const warningCount = filtered.filter((a) => a.status?.toLowerCase() === "warning").length;
    const lateCount = filtered.filter((a) => a.status?.toLowerCase() === "late").length;
    const halfDayCount = filtered.filter((a) => a.status?.toLowerCase() === "half day").length;

    return (
        <AppLayout title="Attendance Report" subtitle="Check-in history across every employee">
            <div className="kpi-grid">
                <div className="kpi-card">
                    <div className="kpi-icon blue">
                        <i className="bi bi-list-check"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Total Records</div>
                        <div className="kpi-value">{filtered.length}</div>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon green">
                        <i className="bi bi-check-circle"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Present</div>
                        <div className="kpi-value">{presentCount}</div>
                    </div>
                </div>
                
                <div className="kpi-card">
                    <div className="kpi-icon blue">
                        <i className="bi bi-clock-history"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Late Count</div>
                        <div className="kpi-value">{lateCount}</div>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon amber" style={{ background: "var(--danger-bg)" }}>
                        <i className="bi bi-hourglass-split" style={{ color: "var(--danger)" }}></i>
                    </div>
                    <div>
                        <div className="kpi-label">Half Day</div>
                        <div className="kpi-value" style={{ color: "var(--danger)" }}>{halfDayCount}</div>
                    </div>
                </div>
            </div>

            <div className="surface surface-pad mb-3">
                <div className="row g-3 align-items-end">
                    <div className="col-md-2">
                        <label className="form-label">Month</label>
                        <select
                            className="form-select"
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                            disabled={!!dateFilter}
                        >
                            {MONTHS.map((m, i) => (
                                <option key={m} value={i + 1}>{m}</option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-2">
                        <label className="form-label">Year</label>
                        <input
                            type="number"
                            className="form-control"
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            disabled={!!dateFilter}
                        />
                    </div>

                    <div className="col-md-3">
                        <label className="form-label">Filter by date</label>
                        <div className="d-flex gap-2">
                            <input
                                type="date"
                                className="form-control"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                            />
                            {dateFilter && (
                                <button
                                    className="icon-btn"
                                    title="Clear date filter"
                                    onClick={() => setDateFilter("")}
                                >
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="col-md-3">
                        <label className="form-label">Search employee</label>
                        <div className="search-box">
                            <i className="bi bi-search"></i>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by employee name…"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="col-md-2">
                        <button className="btn btn-primary w-100" onClick={loadAttendance} disabled={loading}>
                            {loading ? "Loading…" : (
                                <>
                                    <i className="bi bi-arrow-repeat me-2"></i>
                                    Refresh
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            <div className="table-wrap">
                {loading ? (
                    <div className="loading-block">
                        <span className="spinner-dot"></span> Loading attendance…
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <i className="bi bi-calendar2-x"></i>
                        <div className="empty-title">No attendance records found</div>
                        <div className="empty-sub">
                            {search || dateFilter
                                ? "Try a different search term or date."
                                : "No one has checked in for this period."}
                        </div>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Employee</th>
                                    <th>Date</th>
                                    <th>Check In</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((att) => (
                                    <tr key={att.id}>
                                        <td className="num-cell">#{att.id}</td>
                                        <td className="fw-semibold text-dark">{att.employee?.name}</td>
                                        <td>{att.date}</td>
                                        <td className="num-cell">{att.checkIn}</td>
                                        <td>
                                            <span className={`pill ${statusPill(att.status)}`}>
                                                {att.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

export default AttendanceReport;