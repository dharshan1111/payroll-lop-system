import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AppLayout from "../../components/AppLayout";
import { useToast } from "../../context/ToastContext";

function statusPill(status) {
    const s = (status || "").toLowerCase();
    if (s === "present") return "pill-success";
    if (s === "warning") return "pill-warning";
    if (s === "late") return "pill-info";
    if (s === "half day") return "pill-danger";
    return "pill-neutral";
}

function Attendance() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [marking, setMarking] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [dayFilter, setDayFilter] = useState("");

    const toast = useToast();

    const loadHistory = async () => {
        setLoading(true);
        try {
            const response = await api.get("/attendance/myattendance");
            setHistory(
                [...response.data].sort((a, b) => (a.date < b.date ? 1 : -1))
            );
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();

        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const todayStr = new Date().toISOString().slice(0, 10);

    const todayRecord = history.find(
        (a) => a.date === todayStr
    );

    // Attendance allowed only between 8:00 AM and 3:00 PM
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();

    const canMarkAttendance =
        (currentHour > 8 || (currentHour === 8 && currentMinute >= 0)) &&
        currentHour < 15;

    const filteredHistory = useMemo(
        () =>
            dayFilter
                ? history.filter((a) => a.date === dayFilter)
                : history,
        [history, dayFilter]
    );

    const markAttendance = async () => {
        setMarking(true);

        try {
            const response = await api.post("/attendance/mark");
            toast.success(response.data);
            loadHistory();
        } catch (error) {
            console.log(error);

            const msg =
                error.response?.data ||
                "Failed to mark attendance";

            toast.error(msg);
        } finally {
            setMarking(false);
        }
    }
    return (
    <AppLayout
        title="Attendance"
        subtitle="Mark your daily check-in and review your history"
    >
        <div className="row g-4 mb-1">

            {/* Left Card */}
            <div className="col-lg-4">
                <div className="surface surface-pad text-center h-100 d-flex flex-column justify-content-center">

                    <div className="kpi-label mb-1">
                        Today's Date
                    </div>

                    <div className="fw-semibold mb-3">
                        {currentTime.toLocaleDateString(undefined, {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                        })}
                    </div>

                    <div
                        className="num"
                        style={{
                            fontSize: 30,
                            fontWeight: 700,
                        }}
                    >
                        {currentTime.toLocaleTimeString()}
                    </div>

                    <div className="mt-3">
                        {todayRecord ? (
                            <span
                                className={`pill ${statusPill(
                                    todayRecord.status
                                )}`}
                            >
                                {todayRecord.status} · Checked in{" "}
                                {todayRecord.checkIn}
                            </span>
                        ) : (
                            <span className="pill pill-neutral">
                                Not marked yet
                            </span>
                        )}
                    </div>

                    {/* Attendance Button */}

                    <button
                        className="btn btn-primary mt-4"
                        onClick={markAttendance}
                        disabled={
                            marking ||
                            !!todayRecord ||
                            !canMarkAttendance
                        }
                    >
                        {marking ? (
                            "Marking..."
                        ) : todayRecord ? (
                            <>
                                <i className="bi bi-check-circle-fill me-2"></i>
                                Attendance Marked
                            </>
                        ) : !canMarkAttendance ? (
                            <>
                                <i className="bi bi-lock-fill me-2"></i>
                                Attendance Closed
                            </>
                        ) : (
                            <>
                                <i className="bi bi-calendar2-check-fill me-2"></i>
                                Mark Attendance
                            </>
                        )}
                    </button>

                  
                    <div
                        className="text-muted mt-3 d-flex align-items-center justify-content-center gap-1"
                        style={{ fontSize: 12.5 }}
                    >
                        <span>Late check-in policy</span>

                        <i
                            className="bi bi-info-circle"
                            style={{ cursor: "help" }}
                            title="First 2 late check-ins each month (up to 9:45 AM) are just a warning. After that, each late day (up to 12:30 PM) draws 30 minutes from your monthly 2-hour grace pool. Once the pool hits 0, further late days are marked Half Day. Checking in after 12:30 PM is always Half Day.(Attendance can only be marked between 8:00 AM and 3:00 PM.)"
                        ></i>
                    </div>

                </div>
            </div>

            {/* Attendance History */}

            <div className="col-lg-8">
                <div className="table-wrap h-100">

                    <div
                        className="p-3 px-4 d-flex align-items-center justify-content-between flex-wrap gap-2"
                        style={{
                            borderBottom:
                                "1px solid var(--slate-100)",
                        }}
                    >
                        <div className="section-title mb-0">
                            Attendance History
                        </div>

                        <div className="d-flex align-items-center gap-2">

                            <label
                                className="form-label mb-0 text-muted"
                                style={{ fontSize: 12.5 }}
                            >
                                Filter by day
                            </label>

                            <input
                                type="date"
                                className="form-control form-control-sm"
                                style={{ width: 160 }}
                                value={dayFilter}
                                onChange={(e) =>
                                    setDayFilter(
                                        e.target.value
                                    )
                                }
                            />

                            {dayFilter && (
                                <button
                                    className="icon-btn"
                                    onClick={() =>
                                        setDayFilter("")
                                    }
                                >
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            )}
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-block">
                            <span className="spinner-dot"></span>
                            Loading history...
                        </div>
                    ) : history.length === 0 ? (
                        <div className="empty-state">
                            <i className="bi bi-calendar2-x"></i>

                            <div className="empty-title">
                                No attendance yet
                            </div>

                            <div className="empty-sub">
                                Mark your first attendance.
                            </div>
                        </div>
                    ) : filteredHistory.length === 0 ? (
                        <div className="empty-state">
                            <i className="bi bi-calendar2-x"></i>

                            <div className="empty-title">
                                No attendance on this day
                            </div>

                            <div className="empty-sub">
                                Try another date.
                            </div>
                        </div>
                    ) : (
                        <div className="table-responsive">

                            <table className="data-table">

                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Check In</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredHistory.map(
                                        (att) => (
                                            <tr key={att.id}>
                                                <td>
                                                    {att.date}
                                                </td>

                                                <td className="num-cell">
                                                    {
                                                        att.checkIn
                                                    }
                                                </td>

                                                <td>
                                                    <span
                                                        className={`pill ${statusPill(
                                                            att.status
                                                        )}`}
                                                    >
                                                        {
                                                            att.status
                                                        }
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    )}
                                </tbody>

                            </table>

                        </div>
                    )}

                </div>
            </div>

        </div>
    </AppLayout>
);
}
export default Attendance;