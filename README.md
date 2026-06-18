# BuzzApp Mobile

Mobile apps for BuzzApp — Biometric Attendance & Safety System.

**CodeQuest 2026 | Group 99 | KNUST**

## What it does

BuzzApp Mobile is a set of role-based mobile apps built with Expo and React Native. One app serves multiple user types — the screens shown depend on who logs in.

## User Roles

- **Parent** — Home, Notifications, Results, Messages, Profile
- **Teacher** — Attendance, Exeat Approvals, Student Profile, Profile
- **Gate Attendant** — Fullscreen scan terminal
- **Student** — My Attendance, Exeat Request, Profile
- **Admin** — Dashboard, Students, Register Student, Register Parent, Profile

## Demo Login

| Email | Role |
|---|---|
| parent@gmail.com | Parent App |
| teacher@gmail.com | Teacher App |
| gate@gmail.com | Gate Terminal |
| student@gmail.com | Student App |
| admin@gmail.com | Admin App |

Any password works for demo.

## Tech Stack

- Expo SDK 56
- React Native
- TypeScript
- React Navigation Bottom Tabs

## How to Run

`ash
git clone https://github.com/Mobile-App-Dev-Group-99/buzz-mobile.git
cd buzz-mobile/buzzapp
npm install
npx expo start
`

Press a to open on Android emulator, or scan the QR code with Expo Go.

## Project Structure

The main app folder is buzzapp inside buzz-mobile.

- App.tsx — Main entry with role-based navigation
- screens/LoginScreen.tsx — Shared login
- screens/NotificationsScreen.tsx — Parent notifications
- screens/ResultsScreen.tsx — Parent results
- screens/MessagesScreen.tsx — Parent messages
- screens/ProfileScreen.tsx — Parent profile
- screens/gate/GateScanScreen.tsx — Gate terminal
- screens/teacher/TeacherHomeScreen.tsx — Teacher attendance
- screens/teacher/TeacherExeatScreen.tsx — Exeat approvals
- screens/teacher/TeacherProfileScreen.tsx — Teacher profile
- screens/teacher/StudentProfileScreen.tsx — Student detail view
- screens/student/StudentDashboardScreen.tsx — Student dashboard
- screens/student/StudentExeatScreen.tsx — Student exeat requests
- screens/student/StudentProfileScreen.tsx — Student profile
- screens/admin/AdminDashboardScreen.tsx — Admin dashboard
- screens/admin/AdminStudentsScreen.tsx — Students list
- screens/admin/AdminRegisterStudentScreen.tsx — Register student
- screens/admin/AdminRegisterParentScreen.tsx — Register parent
- screens/admin/AdminProfileScreen.tsx — Admin profile

## Related Repositories

- buzz-mobile — this repo
- buzz-web-portal — React admin web portal
- buzz-backend — Spring Boot microservices
- buzz-database — PostgreSQL schema

## Team

Group 99 | CodeQuest 2026 | KNUST
