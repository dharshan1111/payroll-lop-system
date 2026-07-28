import { AllCommunityModule, ModuleRegistry, themeQuartz } from "ag-grid-community";

// Register the community feature set once for the whole app
// (filtering, sorting, pagination, row selection, etc.)
ModuleRegistry.registerModules([AllCommunityModule]);

// AG Grid theme tuned to match the Payroll Console design tokens
// defined in src/styles/theme.css (accent blue + slate neutrals).
export const agGridTheme = themeQuartz.withParams({
    accentColor: "#2f6fed",
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    fontFamily: "inherit",
    fontSize: 14,
    headerBackgroundColor: "#f6f8fb",
    headerFontWeight: 600,
    headerTextColor: "#334155",
    oddRowBackgroundColor: "#ffffff",
    rowHoverColor: "#f6f8fb",
    rowBorder: { color: "#eef2f6", style: "solid", width: 1 },
    wrapperBorder: false,
    wrapperBorderRadius: 0,
    cellTextColor: "#0f172a",
    spacing: 8,
});

// Sensible defaults shared by every grid in the app.
export const defaultColDef = {
    resizable: true,
    sortable: true,
    filter: true,
    flex: 1,
    minWidth: 120,
};