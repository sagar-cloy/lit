# AttendEase – Smart Student Attendance Management System

A modern, responsive university LMS-inspired student attendance management dashboard built with **React**, **TypeScript**, **Tailwind CSS**, and **Browser Local Storage**. Designed for academic submissions and portfolio use, AttendEase requires no mandatory backend or paid APIs.

---

## 1. Project Description

**AttendEase** helps university and college students maintain accurate, subject-wise class attendance logs, monitor real-time attendance percentages against the standard **75% minimum attendance threshold**, calculate the exact number of consecutive future classes required to recover from low attendance, inspect attendance on a monthly calendar, and generate filterable reports exportable to CSV.

---

## 2. Project Objectives

- Provide a centralized, reliable tool for students to record and audit their own attendance independently.
- Implement complete, validated **CRUD** (Create, Read, Update, Delete) operations for both **Subjects** and **Attendance Records**.
- Eliminate manual percentage calculation errors through live, dynamic computation derived directly from stored records.
- Alert students immediately when any course falls below the **75% threshold** and compute exact recovery plans.
- Persist all student data safely across browser refreshes using **Local Storage**, with JSON backup/restore and CSV export.
- Deliver an accessible, responsive interface across desktop, tablet, and mobile screens in both **Light** and **Dark** themes.

---

## 3. Technologies Used

| Layer | Technology |
| :--- | :--- |
| **Markup & UI** | HTML5, React 19, TypeScript |
| **Styling** | Tailwind CSS v4 (`@custom-variant dark` dual-theme architecture) |
| **Icons & Visuals** | `lucide-react` icons, custom responsive SVG radial & bar charts |
| **Typography** | Plus Jakarta Sans (display), DM Sans (body), IBM Plex Mono (tabular metrics) |
| **Persistence** | Browser `localStorage` with runtime schema validation & JSON backup |
| **Build Tool** | Vite 8 |

---

## 4. Features

### Module 1: Dashboard
- Overall attendance percentage radial gauge with a `75%` threshold marker.
- Dynamic 4-column KPI strip: **Total Subjects**, **Classes Conducted**, **Classes Attended**, and **Classes Missed**.
- Automatic **Low-Attendance Warning** panel listing any subject below `75%` alongside exact consecutive classes required for recovery.
- Interactive **Monthly Attendance Overview** bar chart (toggle between **Classes** stacked view and **Percentage** rate view with a dashed `75%` target line; click any month to open it in the Calendar).
- **Subject-wise Progress** list with `75%` reference tick marks and one-click subject inspection.
- **Recent Attendance Records** table with instant detail inspection.

### Module 2: Subject Management
- Full CRUD for courses (Name, Unique Subject Code, Faculty/Teacher, Semester, Planned Total Classes).
- Search by name, code, or faculty; filter by semester and attendance standing (`Good`, `Satisfactory`, `Low Warning`).
- Switch between **Cards** and **Table** layouts.
- Detailed Subject Inspector modal showing course progress, recovery forecast, and full class history.
- Safe cascading delete confirmation that cleanly removes linked attendance records.

### Module 3: Attendance Management
- Full CRUD for class sessions (Subject, Date, Topic Description, Present/Absent status, Teacher name, Optional Remarks).
- Smart teacher auto-fill when selecting a subject (remains editable for substitute lectures).
- Automatic **duplicate prevention** for the same `(subject, date)` pair, with a direct shortcut to edit the existing entry.
- Quick one-click inline status toggle (`Present` / `Absent`).
- Live search, subject dropdown filter, status segmented filter, and multi-column sorting.

### Module 4: Attendance Calculator
- Displays the official attendance and `75%` recovery formulas clearly.
- Real-time overall and subject-wise breakdown with official standing indicators:
  - **85% and above**: `Good`
  - **75% to 84.9%**: `Satisfactory`
  - **Below 75%**: `Low Attendance Warning`
- Shows exact minimum consecutive classes required to reach `75%`, or safe margin classes that can be missed while staying `≥ 75%`.
- **Interactive What-If Planner**: simulate upcoming attended/missed classes across Overall attendance, any registered subject, or custom manual numbers with selectable target thresholds (`70%`, `75%`, `80%`, `85%`).

### Module 5: Attendance Reports
- Four structured report views: **Subject-wise**, **Daily**, **Weekly**, and **Monthly** (expandable period rows).
- Date-range filtering (`From` – `To`) plus quick presets (`All time`, `Last 7 days`, `Last 30 days`, `This month`).
- Subject filter, status filter, live search, and column sorting.
- **RFC-4180 CSV Export** for both the filtered detailed attendance ledger and the subject-wise summary.
- **Print-ready report view** (`@media print` styling with university report header).

### Module 6: Calendar
- Interactive monthly calendar grid (`Sun–Sat`) with previous/next month navigation and a `Today` shortcut.
- Accessible day-level indicators displaying exact Present (`P`) and Absent (`A`) counts plus proportional bar indicators.
- Subject filter dropdown to isolate a single course across the month.
- Selected-date detail panel to view, edit, delete, or log new classes directly on that date.

### Module 7: Settings
- Validated student profile editor (Name, Roll/SRN, University, Course & Branch, Semester, Academic Year).
- Instant **Light / Dark theme** switcher (persisted in Local Storage).
- Storage usage readout, **Export/Import JSON Backup**, **Reset Demo Data**, and **Clear All Data** (with confirmation dialogs).

---

## 5. CRUD Implementation

| Entity | Create | Read | Update | Delete |
| :--- | :--- | :--- | :--- | :--- |
| **Subjects** | `SubjectModal` validates unique code, faculty, semester & planned count | Grid/Table view + `SubjectDetailModal` with live history | Reuses `SubjectModal` pre-populated with subject fields | `ConfirmDialog` cascades deletion to linked attendance records |
| **Attendance** | `AttendanceModal` prevents duplicate `(subjectId, date)` records | Sortable, filterable table + `RecordDetailModal` + Calendar day panel | Reuses `AttendanceModal` + inline Present/Absent toggle | `ConfirmDialog` removes entry and recalculates all stats live |

---

## 6. Attendance Calculation Formula

**Attendance Percentage:**

$$\text{Attendance (\%)} = \left(\frac{\text{Present Classes}}{\text{Total Conducted Classes}}\right) \times 100$$

**Minimum Additional Consecutive Classes to Reach 75%** (assuming all future classes are attended):

Solving $\frac{P + x}{T + x} \ge 0.75$ gives:

$$x = \max(0,\; 3T - 4P)$$

*(Uses exact integer arithmetic for the 75% rule to avoid floating-point rounding discrepancies, and generalizes via $\lceil \frac{t \cdot T - P}{1 - t} \rceil$ for custom targets in the What-If Planner.)*

**Safe Margin (Maximum Consecutive Classes Missable While Staying ≥ 75%):**

$$y = \max\left(0,\; \left\lfloor \frac{4P - 3T}{3} \right\rfloor\right)$$

---

## 7. Project Folder Structure

```text
AttendEase/
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── assets/
    │   └── images/
    ├── types/
    │   └── attendance.ts
    ├── data/
    │   └── demoData.ts
    ├── utils/
    │   ├── calculations.ts
    │   └── storage.ts
    └── components/
        ├── charts/
        │   ├── AttendanceRing.tsx
        │   └── MonthlyBarChart.tsx
        ├── layout/
        │   └── Sidebar.tsx
        ├── modals/
        │   ├── AttendanceModal.tsx
        │   ├── RecordDetailModal.tsx
        │   ├── SubjectDetailModal.tsx
        │   └── SubjectModal.tsx
        ├── modules/
        │   ├── AttendanceView.tsx
        │   ├── CalculatorView.tsx
        │   ├── CalendarView.tsx
        │   ├── DashboardView.tsx
        │   ├── ReportsView.tsx
        │   ├── SettingsView.tsx
        │   └── SubjectsView.tsx
        └── ui/
            ├── AttendanceProgressBar.tsx
            ├── Avatar.tsx
            ├── ConfirmDialog.tsx
            ├── Modal.tsx
            ├── StatusText.tsx
            └── ToastContainer.tsx
```

---

## 8. Installation Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/attendease.git
   cd attendease
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## 9. Execution Instructions

- **Start the development server:**
  ```bash
  npm run dev
  ```
  Open `http://localhost:3000` in any modern web browser.

- **Build for production:**
  ```bash
  npm run build
  ```
  Preview the production bundle locally:
  ```bash
  npm run preview
  ```

- **Type-check the codebase:**
  ```bash
  npm run lint
  ```

---

## 10. Demo Data Included

On first launch, AttendEase seeds realistic sample records in `localStorage` for demonstration:

- **Student:** SAGAR (`R25EN042`)
- **University:** REVA University
- **Course:** B.Tech Computer Science Engineering (AI & ML)
- **Year / Semester:** Second Year (2026–27) · Semester 4
- **Sample Subjects (5 subjects, 74 attendance records across Sep–Dec 2026):**
  1. **Data Structures** (`B23CI0301`) — Dr. Ananya Deshmukh (`14/16 · 87.5% · Good`)
  2. **Discrete Mathematics** (`B23CI0302`) — Prof. Raghavendra Rao (`12/15 · 80.0% · Satisfactory`)
  3. **Artificial Intelligence** (`B23CI0303`) — Dr. Meera Nair (`12/13 · 92.3% · Good`)
  4. **Database Management Systems** (`B23CI0304`) — Prof. Karthik Kulkarni (`11/16 · 68.8% · Low Warning — needs 4 classes`)
  5. **Computer Networks** (`B23CI0305`) — Dr. Vikram Shetty (`9/14 · 64.3% · Low Warning — needs 6 classes`)

---

## 11. Screenshots

> Add screenshots of your local deployment to a `docs/screenshots/` folder and update the paths below for GitHub presentation.

| View | Preview |
| :--- | :--- |
| **Dashboard Overview (Light)** | `docs/screenshots/dashboard-light.png` |
| **Dashboard Overview (Dark)** | `docs/screenshots/dashboard-dark.png` |
| **Subject Management** | `docs/screenshots/subjects.png` |
| **Attendance Log & Modal** | `docs/screenshots/attendance.png` |
| **Attendance Calculator & Planner** | `docs/screenshots/calculator.png` |
| **Reports & CSV Export** | `docs/screenshots/reports.png` |
| **Monthly Calendar** | `docs/screenshots/calendar.png` |

---

## 12. Author Information

- **Author:** SAGAR
- **Institution:** REVA University, Bengaluru
- **Program:** B.Tech Computer Science Engineering (Artificial Intelligence & Machine Learning)
- **Academic Year:** Second Year (2026–27)

---

## 13. License

This project is released under the **MIT License**. You are free to use, modify, and distribute it for academic, personal, and portfolio purposes.
#   U p d a t e d   i n   f e a t u r e   b r a n c h  
 