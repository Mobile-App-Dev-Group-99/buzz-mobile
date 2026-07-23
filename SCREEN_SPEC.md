# BuzzApp — Screen Design Specification

> **For:** UI/UX Redesign by Claude  
> **App:** React Native (Expo 54) school management app  
> **Theme:** Clean, professional, dark green (#1D9E75) primary, dark (#1a1a18) headers, light gray (#F7F6F2) background  
> **Version:** v1.5 · CodeQuest 2026 · Group 99 · KNUST

---

## Global Design Tokens

| Token | Value | Usage |
|-------|-------|-------|
| Primary Green | `#1D9E75` | Buttons, active states, badges |
| Green Light | `#E1F5EE` | Success backgrounds, selected chips |
| Green Dark | `#0F6E56` | Active text on light green |
| Dark | `#1a1a18` | Headers, primary text |
| Red | `#A32D2D` | Errors, logout |
| Red Light | `#FCEBEB` | Error backgrounds |
| Amber | `#BA7517` | Late/warning states |
| Amber Light | `#FAEEDA` | Warning backgrounds |
| Blue | `#185FA5` | Info, exeat |
| Blue Light | `#E6F1FB` | Info backgrounds |
| Gray | `#F7F6F2` | Page background, input backgrounds |
| White | `#ffffff` | Cards |
| Text Primary | `#1a1a18` | Body text |
| Text Secondary | `#888888` | Labels, subtitles |

**Typography:** System font. Headers 16–20px bold. Body 12–14px. Labels 10px uppercase with letter-spacing.

**Card Style:** `borderRadius: 14`, `borderWidth: 0.5`, `borderColor: '#E0DDD5'`, white background.

**Header Style:** Dark (#1a1a18) background, `paddingTop: 50` (safe area), white text. Contains logo row + title.

---

## Navigation Architecture

### App Entry (`App.tsx`)

```
if not logged in:
  LoginScreen | OnboardSchoolScreen | ForgotPasswordScreen

if GATE_ATTENDANT:
  GateScanScreen (standalone, no tab bar)

if TEACHER:
  Bottom Tabs: Attendance | Exeats | Student | Profile

if STUDENT:
  Bottom Tabs: My Attendance | Exeat | Profile

if ADMIN:
  Bottom Tabs: Dashboard | Students | Actions | Profile
  (Hidden tabs: RegisterStudent, RegisterParent, RegisterTeacher, AssignClass — accessible from Actions screen)

if PARENT (default role):
  Bottom Tabs: Home | Alerts | Results | Messages | Profile
```

**Tab Bar Style:** White background, 65px height, 10px bottom padding, 6px top padding, 0.5px top border (#E0DDD5). Active tint: green. Inactive: #ccc. Label: 10px, weight 600.

---

## Auth Screens

### 1. LoginScreen

**Purpose:** Entry point. Email/password login for all roles.

**Layout (top to bottom):**
1. Green circle logo with "B" + "BuzzApp" text
2. Tagline: "Smart School Management"
3. White card:
   - "Welcome back" title (20px bold)
   - "Sign in to your account" subtitle (12px gray)
   - Error box (red background, conditional)
   - Email input (labeled "EMAIL", uppercase small label)
   - Password input (labeled "PASSWORD", with Show/Hide toggle)
   - "Forgot password?" link (green text, right-aligned)
   - Green "Sign In" button (full width, 14px border-radius)
   - "or" divider line
   - Dark outlined "Join with School Code" button
   - "First time? Onboard a new school" link (green text, centered)
4. Footer: "Having trouble? Contact your school admin"
5. Version: "BuzzApp v1.5 · Group 99 · CodeQuest 2026 · KNUST"

**Behavior:**
- Calls `POST /api/auth/login` with `{ email, password }`
- On success: stores JWT token, role, user_id, school_id, email, username in SecureStore
- Routes to role-specific dashboard
- Shows specific error messages: "No account found with this email" / "Incorrect password"

---

### 2. OnboardSchoolScreen

**Purpose:** First-time school registration. Creates school + admin account.

**Layout:**
1. BuzzApp logo + "Onboard Your School" title
2. "Register your school and create an admin account" subtitle
3. White card:
   - Section: "SCHOOL INFORMATION"
     - School Name input
     - Location input
   - Section: "SCHOOL LEVEL"
     - 3-column grid toggle: JHS | SHS | Both (tap to select, green highlight)
   - Section: "ADMIN ACCOUNT"
     - Username input
     - Email input
     - Password input
   - Error box (conditional)
   - Green "Onboard School" button
4. "Back to Sign In" link
5. Version text

**Behavior:**
- Calls `POST /api/auth/onboard-school` with `{ schoolName, location, level, adminUsername, adminEmail, adminPassword }`
- On success: shows success card, then auto-navigates to login after 2s
- Autofill prevention props on all inputs

---

### 3. ForgotPasswordScreen

**Purpose:** Password reset. Returns a temporary password.

**Layout:**
1. "Back to Login" link (top left)
2. Green circle with "#" icon
3. "Forgot Password?" title + subtitle
4. White card:
   - If sent: Green success card showing temporary password in monospace + "Use this temporary password to sign in, then change it."
   - Otherwise: Email input + Green "Reset Password" button
   - Error box (conditional)
   - "Back to Sign In" link
5. Gray help box: "Can't access your email? Contact your school admin"
6. Version text

**Behavior:**
- Calls `POST /api/auth/forgot-password` with `{ email }`
- Returns temporary password (displayed to user)

---

## Admin Screens

### 4. AdminDashboardScreen (Tab: Dashboard)

**Purpose:** Live overview of school attendance.

**Layout:**
1. Header: BuzzApp logo row + LIVE badge (green pulsing dot + "LIVE" text), "Admin Dashboard" title, username subtitle
2. 2×2 stats grid:
   - On Campus (green icon) — count of arrived students
   - Late Arrivals (amber icon) — count
   - Absent (red icon) — count
   - On Exeat (blue icon) — count (currently 0)
3. Section: "LIVE GATE ACTIVITY"
   - Card with feed rows:
     - Avatar (initials, colored circle)
     - Student name + "{gate} · {className}"
     - Status badge: Arrived (green), Late (amber), Departed (dark)
     - Timestamp

**API calls:**
- `GET /api/attendance/summary/today` → `{ presentToday, lateArrivals, absent, onExeat }`
- `GET /api/attendance/live` → array of `{ studentName, className, gate, scanType, status, scannedAt }`

---

### 5. AdminStudentsScreen (Tab: Students)

**Purpose:** View all registered students.

**Layout:**
1. Header: "Students" title + "{count} registered" subtitle
2. Pull-to-refresh enabled
3. Empty state: "No Students Yet" + "Register your first student from the Actions tab"
4. Student cards:
   - Avatar (initials, green circle)
   - Full name (13px bold)
   - "{className} · {gender} · {studentType}" metadata
   - Student ID badge (right side, gray)

**API call:**
- `GET /api/admin/students` → array of `{ id, firstName, lastName, className, gender, studentType, schoolId }`

---

### 6. AdminActionsScreen (Tab: Actions)

**Purpose:** Central hub for admin actions. Replaces the old 7-tab layout.

**Layout:**
1. Header: "Actions" title + "Quick actions" subtitle
2. Section: "MANAGE"
3. 2×2 grid of action cards (each ~48% width):
   - **Register Student** — green circle "+", tap navigates to hidden "RegisterStudent" tab
   - **Register Parent** — blue circle "+", tap navigates to hidden "RegisterParent" tab
   - **Register Teacher** — amber circle "+", tap navigates to hidden "RegisterTeacher" tab
   - **Assign Class** — purple circle "→", tap navigates to hidden "AssignClass" tab
4. Each card: icon circle (44px), title (14px bold), subtitle (11px gray)

**Navigation:** Uses `useNavigation().navigate()` to push to hidden tab screens.

---

### 7. AdminRegisterStudentScreen (Hidden tab, accessed from Actions)

**Purpose:** Register a new student with login credentials.

**Layout:**
1. Header: "Register Student"
2. White card with sections:
   - **STUDENT INFO:** First Name, Last Name inputs
   - **LOGIN CREDENTIALS:** Email, Password inputs
   - **GRADE:** 2-column grid of 6 buttons (JHS 1, JHS 2, JHS 3, SHS 1, SHS 2, SHS 3) — tap to select, green highlight
   - **CLASS:** 3-column grid of 3 buttons (A, B, C) — tap to select, green highlight. Below: preview badge showing combined className (e.g., "SHS 2B")
   - **GENDER:** 2-column toggle (Male / Female)
   - **TYPE:** 2-column toggle (Day / Boarding)
   - Error box (conditional)
   - Green "Register Student" button
3. Success card (conditional): "Student Registered" + "{name} has been added."

**API calls:**
- `POST /api/admin/student` with `{ firstName, lastName, email, password, className, gender, studentType }`

---

### 8. AdminRegisterParentScreen (Hidden tab, accessed from Actions)

**Purpose:** Register a parent and link to one or more students.

**Layout:**
1. Header: "Register Parent"
2. White card with sections:
   - **PARENT INFO:** First Name, Last Name, Phone (optional)
   - **LOGIN CREDENTIALS:** Email, Password
   - **LINK TO STUDENTS (OPTIONAL):** Loading spinner / empty text / horizontal-wrapping chip list
     - Each chip: student name + (className)
     - Tap to toggle selection (green border + checkmark when selected)
     - Below chips: "{N} students selected" count
   - Error box (conditional)
   - Green "Register Parent" button
3. Success card: "Parent Registered" + "{name} has been added."

**Multi-select:** `selectedStudents` is an array. All selected students are linked via `POST /api/admin/link`.

**API calls:**
- `GET /api/admin/students` — populate student picker
- `POST /api/admin/parent` — create parent + user account
- `POST /api/admin/link` (for each selected student) — link parent to student

---

### 9. AdminRegisterTeacherScreen (Hidden tab, accessed from Actions)

**Purpose:** Register a teacher account.

**Layout:**
1. Header: "Register Teacher"
2. White card with sections:
   - **TEACHER INFO:** Full Name, Email, Password inputs
   - Error box (conditional)
   - Green "Register Teacher" button
3. Success card: "Teacher Registered" + "{name} has been added."

**API call:**
- `POST /api/auth/register` with `{ username, email, password, role: 'TEACHER' }`

---

### 10. AdminAssignTeacherScreen (Hidden tab, accessed from Actions)

**Purpose:** Assign a teacher to a specific class.

**Layout:**
1. Header: "Assign Teacher to Class"
2. Section: "TEACHERS"
   - Card listing all teachers with their current assignment:
     - Avatar (initials)
     - Teacher name + email
     - Current class badge (or "Unassigned" in red)
3. Section: "ASSIGN CLASS"
   - Grade selector: 6 buttons (JHS 1–3, SHS 1–3)
   - Class selector: 3 buttons (A, B, C)
   - Preview badge: "e.g. SHS 2B"
   - Green "Assign Class" button

**API calls:**
- `GET /api/admin/teachers` — list teachers with assignments
- `GET /api/admin/teacher-classes` — list teacher-class mappings
- `POST /api/admin/teacher-class` with `{ teacherUserId, className }`

---

### 11. AdminProfileScreen (Tab: Profile)

**Purpose:** Admin profile + settings.

**Layout:**
1. Header (dark, centered):
   - "Admin Profile" small label
   - Avatar circle (72px, green, with initials + check badge)
   - Admin name (20px bold white)
   - "Administrator · {email}" subtitle
   - Stats row (dark translucent bg): Total Students | Total Staff | Active Gates
2. Section: "ACCOUNT"
   - Card with rows: Email, Username, School ID
3. Section: "SETTINGS"
   - Card with menu rows (each has icon, title, subtitle, chevron arrow):
     - School Settings → Alert: "School configuration will be available in a future update."
     - Alert Settings → Alert: threshold settings info
     - SMS Fallback → Alert: SMS feature info
     - Change Password → Opens modal with new password input → calls `POST /api/admin/reset-password`
     - Export Reports → Alert: export feature info
     - Help & Support → Alert: version + contact info
4. Red "Log Out" button
5. Version: "BuzzApp v1.5 · Group 99 · CodeQuest 2026"

**Change Password Modal:**
- Semi-transparent overlay
- White card (16px radius): "Change Password" title, new password input, Cancel / Save buttons

---

## Teacher Screens

### 12. TeacherHomeScreen (Tab: Attendance)

**Purpose:** Class roster with manual attendance marking.

**Layout:**
1. Header: Class name title (e.g., "SHS 2B"), "Class Roster · {N} students" subtitle
2. Stats row (4 items): Present (green) | Late (amber) | Absent (red) | Total
3. ScrollView with student cards:
   - Avatar (colored by status: green=present, amber=late, red=absent, gray=not marked)
   - Student name
   - Status label: Present / Late / Absent / Not Marked
   - Three action buttons on right:
     - ✓ (green, mark Present)
     - L (amber, mark Late)
     - ✕ (red, mark Absent)
   - Buttons disabled while marking (loading spinner)

**Unassigned state:** "No Class Assigned" + message

**API calls:**
- `GET /api/teacher/me/class` → `{ className }`
- `GET /api/attendance/class/{className}/roster` → array of `{ id, firstName, lastName, className, todayStatus, todayLate }`
- `POST /api/attendance/manual` with `{ studentId, status: 'PRESENT'|'LATE'|'ABSENT' }`

---

### 13. TeacherExeatScreen (Tab: Exeats)

**Purpose:** Manage exeat requests for teacher's class.

**Layout:**
1. Header: "Exeats" title + "+ New" button (green)
2. Filter tabs: Pending ({count}) | Approved ({count}) | Denied ({count}) — horizontal scrolling
3. Exeat cards:
   - Avatar (initials) + Student name + Class
   - Status badge (color-coded)
   - Reason text
   - "Expected: {date}" + "Created: {date}"
   - "Approved by: {name}" (if applicable)
   - Action buttons (PENDING only): Deny (red outline) | Approve (green)
4. Empty state: "No {status} exeats" + icon

**Create Exeat Modal:**
- Student picker (horizontal chips from teacher's class)
- Reason text input (multiline)
- Expected Return text input
- Green "Create Exeat" button
- "Cancel" text link

**API calls:**
- `GET /api/teacher/exeats` → array of exeat objects
- `GET /api/teacher/me/class` → class name
- `GET /api/admin/students/class/{className}` → students for picker
- `POST /api/teacher/exeat/create` with `{ studentId, reason, expectedReturn }`
- `PUT /api/teacher/exeat/{id}/approve` or `/deny`

---

### 14. TeacherProfileScreen (Tab: Profile)

**Purpose:** Teacher profile + settings.

**Layout:**
1. Header (dark, centered):
   - "Profile" small label
   - Avatar circle (72px, green, with initials + check badge)
   - Teacher name (18px bold white)
   - "Teacher · {email}" subtitle
   - Stats row: Students (count) | My Class (className) | Avg Attend. (—)
2. Section: "ACCOUNT"
   - Card: Email, Username rows
3. Section: "SETTINGS"
   - Card: Notification Settings, Change Password, Help & Support, Terms & Privacy Policy (all with chevrons, show alerts on tap)
4. Red "Log Out" button
5. Version text

---

### 15. TeacherStudentProfileScreen (Tab: Student)

**Purpose:** Look up individual student attendance in teacher's class.

**Layout:**
1. Header: "Student Lookup" title, "{className} · {N} students" subtitle
2. **List view** (default):
   - Search input (magnifying glass icon)
   - Student cards: Avatar + name + className + chevron arrow
3. **Detail view** (when student tapped):
   - "Back to list" link (green)
   - Detail card: Large avatar, student name, className
   - Section: "RECENT ATTENDANCE"
     - Rows with status dot (green/amber/red), status text, date, time, gate

**API calls:**
- `GET /api/teacher/me/class` → class name
- `GET /api/admin/students` → filtered to teacher's class
- `GET /api/attendance/student/{id}` → attendance history

---

## Student Screens

### 16. StudentDashboardScreen (Tab: My Attendance)

**Purpose:** Student's own attendance overview.

**Layout:**
1. Header: BuzzApp logo, "Good morning, {firstName}" greeting, "{className} · Student #{id}" subtitle
2. Latest event card (conditional):
   - Colored icon (green=arrived, amber=late)
   - Status text: "You arrived at school" / "Late arrival"
   - Gate + time
3. Stats row (2 columns):
   - ATTENDANCE: term percentage (large number)
   - STREAK: days on time (large number)
4. Section: "RECENT ACTIVITY"
   - Card with up to 5 rows:
     - Status dot (color-coded)
     - "Arrived" / "Late" / "Departed"
     - Gate name + time

**API calls:**
- `GET /api/student/me` → `{ id, firstName, lastName, className }`
- `GET /api/attendance/student/{id}` → attendance history
- `GET /api/attendance/student/{id}/term` → `{ attendancePercentage, currentStreak, totalDaysPresent, totalSchoolDays }`

---

### 17. StudentExeatScreen (Tab: Exeat)

**Purpose:** Request exeat + view history.

**Layout:**
1. Header: BuzzApp logo, "Exeat Requests" title, student name + class
2. Tab bar: "New Request" | "History ({count})"

**Request tab:**
- Info card (blue background): "Exeat requests are reviewed by your class teacher. You will be notified once approved."
- Section: "REASON FOR EXEAT"
  - 2-column grid of reason cards (tap to select, green border):
    - Home Weekend
    - Medical
    - Family Emergency
    - Bereavement
    - Other
- Section: "ADDITIONAL NOTES (OPTIONAL)"
  - Multiline TextInput
- Green "Submit Exeat Request" button
- Success card (conditional)

**History tab:**
- Exeat history cards:
  - Reason title + status badge (color-coded: Returned=green, Approved=blue, Pending=amber, Denied=red)
  - Divider
  - "Expected: {date}" + "Actual: {date}" (if returned)

**API calls:**
- `GET /api/student/me` → student info
- `GET /api/exeat/student/{id}` → exeat history
- `POST /api/exeat/request` with `{ studentId, reason, expectedReturn }`

---

### 18. StudentProfileScreen (Tab: Profile)

**Purpose:** Student profile + stats.

**Layout:**
1. Header (dark, centered):
   - "My Profile" small label
   - Avatar circle (green, initials + check badge)
   - Student name (18px bold white)
   - "{className} · {email}" subtitle
   - Stats row: Attendance % | Day Streak | Days Present
2. Section: "MY INFO"
   - Card: Student ID, Email, Class rows
3. Section: "SETTINGS"
   - Card: Notification Settings, Change Password, Help & Support (with chevrons)
4. Red "Log Out" button
5. Version: "BuzzApp v1.5.0 · Group 99 · CodeQuest 2026"

---

## Gate Screen

### 19. GateScanScreen (Standalone, no tab bar)

**Purpose:** Fingerprint scanner terminal for school gate.

**Layout:**
1. Header bar:
   - BuzzApp logo + "Gate Terminal"
   - School name + "Gate 1"
   - LED indicator (changes color per state)
   - Live clock (HH:MM:SS)
   - Logout button
2. Dynamic background color (green=success, amber=late, red=error)
3. Center content (switches by state):

   **Idle:**
   - Large pulsing circular scanner graphic (animated concentric rings)
   - "Ready to Scan" text

   **Scanning:**
   - Static scanner graphic
   - "Scanning..." text

   **Matched/Late/Departed:**
   - Student avatar (large initials circle)
   - Student name (20px bold)
   - Class / student code
   - Status banner: "Arrived at School" / "Late Arrival" / "Departed"
   - Event badge: "Arrival" / "Departure"
   - "Parent notified" subtitle

   **Unknown:**
   - Question mark avatar
   - "Unknown Fingerprint" title
   - "No matching student found" subtitle
   - Alert note card

   **Duplicate:**
   - Student avatar
   - "Already Scanned Today" banner

   **Exeat Warning:**
   - Exclamation avatar
   - "No Approved Exeat On Record" banner

4. Demo bar (bottom):
   - Simulation buttons: Match | Late | Depart | Unknown | Duplicate | No Exeat
   - Manual scan input field + "Scan" button

**API call:**
- `POST /api/attendance/scan` with `{ studentId, scanType: 'ARRIVAL'|'DEPARTURE', gate }`

---

## Parent Screens

### 20. HomeScreen (Tab: Home)

**Purpose:** Parent dashboard showing children's attendance.

**Layout:**
1. Header (dark):
   - BuzzApp logo row + notification bell (red dot)
   - "Good morning" greeting + "Parent Dashboard" subtitle
   - Child switcher: horizontal chips for each child (name + class), tap to select, green highlight
2. Latest event card (conditional, for selected child):
   - Green icon + "{childName} arrived at school"
   - Gate + time
3. Stats row (2 columns):
   - CHILDREN: count (linked to account)
   - SCANS TODAY: count (for selected child)
4. "THIS WEEK" calendar card:
   - Mon–Sat columns with colored dots:
     - Green = present, Amber = late, Red = absent, Dark = today, Gray = no data
   - Each dot shows icon: ✓ / L / A / • / –

**API calls:**
- `GET /api/parent/me/children` → `{ parent: { parentId }, children: [{ id, firstName, lastName, className }] }`
- `GET /api/attendance/student/{selectedChildId}` → attendance history

---

### 21. NotificationsScreen (Tab: Alerts)

**Purpose:** Parent notifications feed.

**Layout:**
1. Header: "Notifications" title + "All alerts" subtitle
2. Grouped notifications:
   - Group labels: "Today" / "Yesterday" / "Earlier"
   - White card per group with notification rows:
     - Unread dot (green, conditional)
     - Icon circle (color-coded by type: green=arrival, amber=late, red=absent, blue=exeat)
     - Title + message text
     - Timestamp
3. Empty state: "No notifications yet"

**API call:**
- `GET /api/notification/parent/{parentId}` → notification array

---

### 22. ResultsScreen (Tab: Results)

**Purpose:** Student academic results. Currently placeholder.

**Layout:**
1. Header: "Results" title + "Parent View" subtitle
2. Center content: "Coming Soon" + description

**No API calls.**

---

### 23. MessagesScreen (Tab: Messages)

**Purpose:** Parent-school messaging. Currently placeholder.

**Layout:**
1. Header: "Messages" title + "Parent" subtitle
2. Center content: "Coming Soon" + description

**No API calls.**

---

### 24. ProfileScreen (Tab: Profile)

**Purpose:** Parent profile + settings.

**Layout:**
1. Header (dark, centered):
   - "Profile" small label
   - Avatar circle (72px, green, initials + check badge)
   - Parent name (18px bold white)
   - Email subtitle
   - Stats row: Children (count) | Avg Attendance (—) | Day Streak (—)
2. Section: "ACCOUNT"
   - Card: Email, Name rows
3. Section: "MY CHILDREN"
   - Card with child rows:
     - Avatar (initials, green light bg)
     - Name + className
     - Dividers between rows
4. Section: "SETTINGS"
   - Card with menu items (icon + title + subtitle + chevron):
     - Notification Settings → Alert with info
     - Change Password → "Contact your school admin"
     - SMS Fallback → Feature info
     - Language → "English" + coming soon
     - Help & Support → Version + contact
     - Terms & Privacy Policy → Policy summary
5. Red "Log Out" button
6. Version: "BuzzApp v1.5 · Group 99 · CodeQuest 2026"

---

## API Endpoints Reference

### Auth Service (`auth-service-bpwr.onrender.com`)
| Method | Endpoint | Auth | Body |
|--------|----------|------|------|
| POST | `/api/auth/login` | No | `{ email, password }` |
| POST | `/api/auth/register` | JWT | `{ username, email, password, role }` |
| POST | `/api/auth/onboard-school` | No | `{ schoolName, location, level, adminUsername, adminEmail, adminPassword }` |
| POST | `/api/auth/forgot-password` | No | `{ email }` |
| POST | `/api/admin/reset-password` | JWT | `{ email, newPassword }` |
| GET | `/api/auth/validate` | JWT | — |
| GET | `/api/auth/me` | JWT | — |

### Attendance Service (`attendance-service-40dn.onrender.com`)
| Method | Endpoint | Auth | Body |
|--------|----------|------|------|
| POST | `/api/attendance/scan` | JWT | `{ studentId, scanType, gate }` |
| POST | `/api/attendance/manual` | JWT (TEACHER) | `{ studentId, status }` |
| GET | `/api/attendance/summary/today` | JWT | — |
| GET | `/api/attendance/live` | JWT | — |
| GET | `/api/attendance/classes/today` | JWT | — |
| GET | `/api/attendance/class/{className}/today` | JWT | — |
| GET | `/api/attendance/class/{className}/roster` | JWT (TEACHER) | — |
| GET | `/api/attendance/weekly` | JWT | — |
| GET | `/api/attendance/student/{id}` | JWT | — |
| GET | `/api/attendance/student/{id}/term` | JWT | — |
| GET | `/api/attendance/student/{id}/week` | JWT | — |
| GET | `/api/student/me` | JWT (STUDENT) | — |
| GET | `/api/parent/me/children` | JWT (PARENT) | — |
| GET | `/api/teacher/me/class` | JWT (TEACHER) | — |
| POST | `/api/teacher/exeat/create` | JWT (TEACHER) | `{ studentId, reason, expectedReturn }` |
| PUT | `/api/teacher/exeat/{id}/approve` | JWT (TEACHER) | — |
| PUT | `/api/teacher/exeat/{id}/deny` | JWT (TEACHER) | — |
| GET | `/api/teacher/exeats` | JWT (TEACHER) | — |
| GET | `/api/exeat/student/{id}` | JWT | — |
| POST | `/api/exeat/request` | JWT (STUDENT) | `{ studentId, reason, expectedReturn }` |
| POST | `/api/admin/student` | JWT (ADMIN) | `{ firstName, lastName, email, password, className, gender, studentType }` |
| POST | `/api/admin/parent` | JWT (ADMIN) | `{ firstName, lastName, phone, email, password }` |
| POST | `/api/admin/link` | JWT (ADMIN) | `{ studentId, parentId }` |
| GET | `/api/admin/students` | JWT (ADMIN) | — |
| GET | `/api/admin/parents` | JWT (ADMIN) | — |
| GET | `/api/admin/teachers` | JWT (ADMIN) | — |
| GET | `/api/admin/teacher-classes` | JWT (ADMIN) | — |
| GET | `/api/admin/students/class/{className}` | JWT (ADMIN) | — |
| POST | `/api/admin/teacher-class` | JWT (ADMIN) | `{ teacherUserId, className }` |
| GET | `/api/admin/teacher-class/{className}` | JWT (ADMIN) | — |

### Safety Service (`safety-service-djmq.onrender.com`)
| Method | Endpoint | Auth | Body |
|--------|----------|------|------|
| GET | `/api/notification/parent/{parentId}` | JWT | — |

---

## Key Data Models

### User
```
id, username, email, role (ADMIN|TEACHER|STUDENT|PARENT), schoolId, password
```

### Student
```
id, firstName, lastName, className, dateOfBirth, gender (MALE|FEMALE), 
studentType (DAY|BOARDING), schoolId, userId, photoUrl
```

### Parent
```
id, firstName, lastName, phone, email, schoolId, userId
```

### StudentParent (junction)
```
studentId + parentId (composite key)
```

### TeacherClass
```
id, teacherUserId, className, schoolId
```

### AttendanceEvent
```
id, studentId, scanType (ARRIVAL|DEPARTURE), scannedAt, isLate, 
gate, schoolId, status (ARRIVED|LATE|DEPARTED|ABSENT)
```

### Exeat
```
id, studentId, approvedBy, reason, expectedReturn, actualReturn, 
createdAt, status (PENDING|APPROVED|DENIED|RETURNED|OVERDUE), schoolId
```

### Notification
```
id, parentId, message, type, sentAt, isRead, schoolId
```

---

## Design Notes for Redesign

1. **Current issues to fix:**
   - Tab bar is too crowded on some roles (was 7 tabs for admin, now 4)
   - Profile menu items were non-functional (now show alerts)
   - Parent registration lacked multi-select for students (now fixed)
   - Some screens have hardcoded/mock data (Results, Messages)

2. **Responsive concerns:**
   - All screens use fixed padding/margins, no responsive breakpoints
   - Tab bar height is fixed at 65px
   - Cards use percentage-based width in grids (48%)

3. **Color consistency:**
   - Green (#1D9E75) is used for primary actions, success, active states
   - Dark (#1a1a18) for all headers
   - Gray (#F7F6F2) for all page backgrounds
   - White for all cards

4. **Navigation patterns:**
   - Bottom tabs for main navigation within each role
   - Hidden tabs + navigation.navigate() for sub-screens (admin actions)
   - Modal overlays for create/edit forms (teacher exeat, admin password)

5. **Empty states:**
   - "No Students Yet" with action hint
   - "No {status} exeats" with icon
   - "No notifications yet"
   - "Coming Soon" for unimplemented features

6. **Loading states:**
   - ActivityIndicator (green, large) centered on screen
   - No skeleton loaders currently

7. **Error handling:**
   - Red background boxes with error text
   - Alert.alert() for menu items
   - Specific login error messages from backend
