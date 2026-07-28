import { useEffect, useState } from "react";
import api from "../api/axios";

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function HolidayCalendar() {
    const today = new Date();
    const [month, setMonth] = useState(today.getMonth() + 1);
    const [year, setYear] = useState(today.getFullYear());
    const [holidays, setHolidays] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadCalendar = async (m, y) => {
        setLoading(true);
        try {
            const response = await api.get(`/holiday/calendar?month=${m}&year=${y}`);
            setHolidays(response.data);
        } catch (error) {
            console.log(error);
            setHolidays([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadCalendar(month, year);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [month, year]);

    const goPrevMonth = () => {
        if (month === 1) {
            setMonth(12);
            setYear((y) => y - 1);
        } else {
            setMonth((m) => m - 1);
        }
    };

    const goNextMonth = () => {
        if (month === 12) {
            setMonth(1);
            setYear((y) => y + 1);
        } else {
            setMonth((m) => m + 1);
        }
    };

    const holidayMap = new Map(holidays.map((h) => [h.date, h]));

    const firstOfMonth = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const startWeekday = firstOfMonth.getDay(); // 0=Sun

    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) cells.push(day);

    const isToday = (day) =>
        day === today.getDate() &&
        month === today.getMonth() + 1 &&
        year === today.getFullYear();

    const pad = (n) => String(n).padStart(2, "0");

    return (
        <div className="surface surface-pad h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
                <div>
                    <div className="section-title mb-0">Holiday Calendar</div>
                    <div className="section-sub mb-0">Weekends, holidays &amp; monthly offs</div>
                </div>
                <div className="d-flex align-items-center gap-2">
                    <button className="icon-btn" onClick={goPrevMonth} title="Previous month">
                        <i className="bi bi-chevron-left"></i>
                    </button>
                    <span className="fw-semibold" style={{ minWidth: 118, textAlign: "center" }}>
                        {MONTHS[month - 1]} {year}
                    </span>
                    <button className="icon-btn" onClick={goNextMonth} title="Next month">
                        <i className="bi bi-chevron-right"></i>
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="loading-block">
                    <span className="spinner-dot"></span> Loading calendar…
                </div>
            ) : (
                <>
                    <div
                        className="d-grid text-center"
                        style={{ gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}
                    >
                        {WEEKDAYS.map((w, i) => (
                            <div
                                key={w}
                                className="fw-semibold"
                                style={{
                                    fontSize: 12,
                                    padding: "4px 0",
                                    color: i === 0 || i === 6 ? "var(--slate-400)" : "var(--slate-600, #6b7280)",
                                }}
                            >
                                {w}
                            </div>
                        ))}

                        {cells.map((day, idx) => {
                            if (day === null) {
                                return <div key={`empty-${idx}`}></div>;
                            }

                            const colIndex = (startWeekday + day - 1) % 7;
                            const isWeekend = colIndex === 0 || colIndex === 6; // Sun or Sat

                            const dateKey = `${year}-${pad(month)}-${pad(day)}`;
                            const holiday = holidayMap.get(dateKey);
                            const isManual = holiday?.type === "Manual";

                            let bg = "transparent";
                            let color = "inherit";

                            if (isManual) {
                                bg = "var(--danger-bg)";
                                color = "var(--danger)";
                            } else if (isWeekend) {
                                bg = "var(--slate-100, #f1f5f9)";
                                color = "var(--slate-400, #94a3b8)";
                            }

                            return (
                                <div
                                    key={dateKey}
                                    title={holiday ? holiday.reason : (isWeekend ? "Weekend" : undefined)}
                                    style={{
                                        padding: "6px 0",
                                        borderRadius: 8,
                                        background: bg,
                                        color: color,
                                        fontWeight: isToday(day) ? 700 : 500,
                                        border: isToday(day) ? "1.5px solid var(--accent)" : "1.5px solid transparent",
                                        fontSize: 13,
                                        cursor: (holiday || isWeekend) ? "help" : "default",
                                    }}
                                >
                                    {day}
                                </div>
                            );
                        })}
                    </div>

                    <div className="d-flex align-items-center gap-3 mt-3" style={{ fontSize: 12 }}>
                        <span className="d-flex align-items-center gap-1">
                            <span
                                style={{
                                    width: 10, height: 10, borderRadius: 3,
                                    background: "var(--danger-bg)", display: "inline-block",
                                }}
                            ></span>
                            Holiday
                        </span>
                        <span className="d-flex align-items-center gap-1">
                            <span
                                style={{
                                    width: 10, height: 10, borderRadius: 3,
                                    background: "var(--slate-100, #f1f5f9)", display: "inline-block",
                                }}
                            ></span>
                            Weekend
                        </span>
                    </div>
                </>
            )}
        </div>
    );
}

export default HolidayCalendar;