import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const NAVY = [16, 29, 51];
const SLATE = [100, 116, 139];
const LIGHT = [246, 248, 251];
const GREEN = [21, 128, 61];
const RED = [185, 28, 28];
const BORDER = [226, 232, 240];

function money(n) {
    return `Rs. ${Number(n || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
    })}`;
}

/**
 * Generates and downloads a formatted payslip PDF for a single employee/period.
 * `salary` is a SalaryResponseDto-shaped object:
 * { employeeName, email, department, role, month, year, salary,
 *   totalDays, holidayCount, workingDays, leaveCount, perDaySalary,
 *   lopAmount, finalSalary, employeeId }
 */
export function downloadPayslip(salary) {
    if (!salary) return;

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 40;
    const monthLabel = MONTHS[(salary.month || 1) - 1] || String(salary.month);

    // ---- Header band ----
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, pageWidth, 74, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Payroll Console", margin, 32);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(200, 210, 230);
    doc.text("LOP System — Payroll Department", margin, 48);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(255, 255, 255);
    doc.text("PAYSLIP", pageWidth - margin, 32, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(200, 210, 230);
    doc.text(`${monthLabel} ${salary.year}`, pageWidth - margin, 48, { align: "right" });
// ---- Employee details block ----
let y = 100;

doc.setTextColor(15, 23, 42);
doc.setFont("helvetica", "bold");
doc.setFontSize(11);
doc.text("Employee Details", margin, y);

y += 10;

doc.setDrawColor(...BORDER);
doc.line(margin, y, pageWidth - margin, y);

y += 22;

const leftX = margin;
const rightX = pageWidth / 2 + 20;

const rowHeight = 42;
const labelOffset = 0;
const valueOffset = 15;

const employeeRows = [
    [
        ["Employee Name", salary.employeeName || "-"],
        [
            "Employee ID",
            salary.employeeId
                ? `EMP-${String(salary.employeeId).padStart(4, "0")}`
                : "-",
        ],
    ],
    [
        ["Department", salary.department || "-"],
        ["Designation", salary.role || "-"],
    ],
    [
        ["Email", salary.email || "-"],
        ["Pay Period", `${monthLabel} ${salary.year}`],
    ],
];

employeeRows.forEach((row, index) => {
    const currentY = y + index * rowHeight;

    // Left Column
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...SLATE);
    doc.text(row[0][0].toUpperCase(), leftX, currentY + labelOffset);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(String(row[0][1]), leftX, currentY + valueOffset);

    // Right Column
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...SLATE);
    doc.text(row[1][0].toUpperCase(), rightX, currentY + labelOffset);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(String(row[1][1]), rightX, currentY + valueOffset);
});

// Move Y after employee details
y += employeeRows.length * rowHeight + 10;

// ---- Attendance summary strip ----
doc.setFillColor(...LIGHT);
doc.roundedRect(margin, y, pageWidth - margin * 2, 46, 4, 4, "F");

const stats = [
    ["Total Days", salary.totalDays],
    ["Holidays", salary.holidayCount],
    ["Working Days", salary.workingDays],
    ["Unpaid Leave", salary.leaveCount],
];

const stripW = (pageWidth - margin * 2) / stats.length;

stats.forEach((s, i) => {
    const x = margin + i * stripW + stripW / 2;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...SLATE);
    doc.text(s[0].toUpperCase(), x, y + 18, {
        align: "center",
    });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(String(s[1]), x, y + 35, {
        align: "center",
    });
});

y += 68;
    // ---- Earnings / deductions table ----
    autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        head: [["Description", "Details", "Amount"]],
        body: [
            ["Basic Salary", "Monthly gross salary", money(salary.salary)],
            ["Per-day Rate", `Salary / ${salary.workingDays} working days`, money(salary.perDaySalary)],
            [
                "Loss of Pay (LOP)",
                `${salary.leaveCount} unpaid leave day(s)`,
                `- ${money(salary.lopAmount)}`,
            ],
        ],
        headStyles: { fillColor: NAVY, textColor: 255, fontSize: 9.5 },
        bodyStyles: { fontSize: 9.5, textColor: [51, 65, 85] },
        alternateRowStyles: { fillColor: [249, 250, 252] },
        columnStyles: {
            2: { halign: "right", fontStyle: "bold" },
        },
        didParseCell: (data) => {
            if (data.section === "body" && data.row.index === 2 && data.column.index === 2) {
                data.cell.styles.textColor = RED;
            }
        },
    });

    y = doc.lastAutoTable.finalY + 20;

    // ---- Net pay box ----
    doc.setFillColor(...GREEN);
    doc.roundedRect(margin, y, pageWidth - margin * 2, 46, 4, 4, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("NET PAY", margin + 16, y + 19);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.text(money(salary.finalSalary), pageWidth - margin - 16, y + 30, { align: "right" });

    y += 70;

    // ---- Footer ----
    doc.setDrawColor(...BORDER);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;

    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(...SLATE);
    doc.text(
        "This is a system-generated payslip and does not require a signature.",
        margin,
        y
    );
    doc.text(
        `Generated on ${new Date().toLocaleDateString("en-IN", {
            year: "numeric",
            month: "long",
            day: "numeric",
        })}`,
        pageWidth - margin,
        y,
        { align: "right" }
    );

    const safeName = (salary.employeeName || "employee").replace(/[^a-z0-9]+/gi, "_");
    doc.save(`Payslip_${safeName}_${monthLabel}_${salary.year}.pdf`);
}
