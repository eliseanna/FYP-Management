# FYP Management System - Complete Functionality and Testing Guide

## 1. Document Purpose

This document provides a complete, end-to-end guide for all product functionality and testing workflows for the FYP Management System across all three roles:

1. Student
2. Supervisor
3. Admin

It covers:

1. Environment setup
2. Test data preparation
3. Detailed functional behavior per module
4. Detailed functional workflows per role
5. API-level verification
6. Authorization and security checks
7. Negative and edge case testing
8. Regression checklist
9. Reporting template

---

## 2. System Overview

The application has:

1. Frontend: React + Vite (role-based dashboards and pages)
2. Backend: Node.js + Express + MongoDB
3. Authentication: JWT-based
4. Role-based authorization: student, supervisor, admin
5. Matching engine: Gemini API with fallback keyword matching when no API key is available

Core modules:

1. Auth: register/login/profile
2. Proposals: create/edit/delete/review
3. Allocations: admin assignment of proposal to supervisor
4. AI Matching: ranking supervisors against a proposal
5. Logs: admin activity audit

---

## 3. Prerequisites

Before testing, ensure:

1. Node.js and npm installed
2. MongoDB connection available
3. Environment variables configured in server `.env`
4. Dependencies installed in both client and server

Required server environment variables:

1. `MONGO_URI`
2. `JWT_SECRET`
3. `JWT_EXPIRES_IN`

Optional but recommended:

1. `GEMINI_API_KEY` (if missing, fallback matcher still works)

---

## 4. Startup Procedure

Use separate terminals.

### 4.1 Start backend

1. Open terminal in `server`
2. Run: `npm install`
3. Run: `npm run dev`
4. Verify health endpoint: `GET http://localhost:5000/api/health`

Expected result:

1. Response status `200`
2. Body contains `status: OK`

### 4.2 Start frontend

1. Open terminal in `client`
2. Run: `npm install`
3. Run: `npm run dev`
4. Open browser URL shown by Vite (typically `http://localhost:5173`)

Important:

1. Do not run `npm run dev` at project root because root has no combined dev script.

---

## 5. Test Data Setup

Create at least these users:

1. `student1` (role: student)
2. `student2` (role: student)
3. `supervisor1` (role: supervisor, with expertise keywords)
4. `supervisor2` (role: supervisor, with different expertise)
5. `admin1` (role: admin)

You can create users via UI Register page or API.

Sample registration payload:

```json
{
  "name": "Student One",
  "email": "student1@test.com",
  "password": "123456",
  "role": "student",
  "expertiseKeywords": []
}
```

Supervisor sample payload:

```json
{
  "name": "Supervisor One",
  "email": "supervisor1@test.com",
  "password": "123456",
  "role": "supervisor",
  "expertiseKeywords": ["AI", "Machine Learning", "Data Mining"]
}
```

Admin sample payload:

```json
{
  "name": "Admin One",
  "email": "admin1@test.com",
  "password": "123456",
  "role": "admin",
  "expertiseKeywords": []
}
```

---

## 6. Full End-to-End Scenario (Recommended Main Flow)

Run this exact sequence as your primary acceptance test.

1. Login as `student1`
2. Create two proposals
3. Edit one proposal
4. Login as `admin1`
5. Run AI match for one student proposal
6. Allocate matched supervisor to that proposal
7. Login as `supervisor1`
8. Review allocated proposal, add score and notes
9. Login as `student1`
10. Confirm allocated proposal is locked for edit/delete
11. Login as `admin1`
12. Verify all actions appear in logs

If this flow passes, core functionality is healthy.

---

## 7. Student Workflow - Detailed Test Cases

### 7.1 Student login and dashboard

Steps:

1. Login with valid student credentials
2. Observe redirect to dashboard
3. Verify cards: total proposals, pending, allocated

Expected:

1. Successful login
2. Correct role-based dashboard
3. Counts match actual proposal data

### 7.2 Create proposal

Steps:

1. Navigate to New Proposal
2. Enter valid title (>= 5 chars)
3. Enter valid abstract (>= 20 chars)
4. Enter keywords
5. Submit

Expected:

1. Proposal is created with status `pending`
2. User returns to proposal list
3. New proposal appears in list

### 7.3 Edit proposal (pending)

Steps:

1. Open proposal detail
2. Change title/abstract/keywords
3. Save changes

Expected:

1. Save succeeds
2. Updated values visible immediately

### 7.4 Delete proposal (pending)

Steps:

1. Open proposal detail
2. Click delete
3. Confirm prompt

Expected:

1. Proposal removed
2. Redirect to proposal list
3. Deleted item no longer visible

### 7.5 Student negative validation tests

Execute each and verify message:

1. Title < 5 characters -> validation error
2. Abstract < 20 characters -> validation error
3. Empty keywords -> validation error
4. Invalid email at login/register -> validation error
5. Wrong password at login -> unauthorized error

### 7.6 Student authorization tests

1. Try opening `/admin/users` -> should not access
2. Try opening `/supervisor/reviews` -> should not access
3. Try reading another student's proposal by ID via API -> `403 Not authorized`

### 7.7 Allocated proposal lock test

Precondition:

1. Admin has allocated proposal

Steps:

1. Student opens allocated proposal detail
2. Attempt edit
3. Attempt delete

Expected:

1. UI shows locked warning
2. Save and delete actions are disabled or rejected
3. Backend blocks update/delete when allocated for non-admin users

---

## 8. Supervisor Workflow - Detailed Test Cases

### 8.1 Supervisor login and dashboard

Steps:

1. Login as supervisor
2. Verify dashboard shows allocations and expertise summary

Expected:

1. Supervisor dashboard opens
2. Only own allocations are visible

### 8.2 Review Center load

Steps:

1. Open Review Center
2. Inspect allocated proposals list

Expected:

1. Only proposals assigned to logged-in supervisor appear
2. Student name and proposal content are visible

### 8.3 Submit review score and notes

Steps:

1. Set review score between 0 and 100
2. Add review notes
3. Set status (allocated/rejected/pending)
4. Save review

Expected:

1. Save succeeds
2. Proposal review fields persist
3. Backend stores `reviewedBy` and `reviewedAt`

### 8.4 Update expertise keywords

Steps:

1. Click update expertise keywords action
2. Enter comma-separated keywords
3. Submit

Expected:

1. Profile update succeeds
2. Refreshed UI shows updated keywords

### 8.5 Supervisor negative tests

1. Score out of valid range -> should be rejected by schema/validation
2. Supervisor attempts admin pages -> blocked
3. Supervisor attempts user management API -> forbidden (`403`)

---

## 9. Admin Workflow - Detailed Test Cases

### 9.1 Admin login and summary

Steps:

1. Login as admin
2. Open admin dashboard

Expected:

1. Summary cards load users/proposals/allocations counts
2. No authorization errors

### 9.2 User management

Steps:

1. Open Users page
2. Change user role
3. Delete a non-critical test user

Expected:

1. Role update persists
2. Deletion persists
3. Page reloads updated list
4. Activity log entry created

### 9.3 AI matching execution

Precondition:

1. At least one proposal exists
2. At least one supervisor exists

Steps:

1. Open AI Matching page
2. Select proposal
3. Click Run AI Match

Expected:

1. Ranked matches are displayed
2. If GEMINI unavailable, fallback still returns deterministic matches

### 9.4 Allocation creation

Steps:

1. Click Allocate for top-ranked supervisor

Expected:

1. Allocation is created
2. Proposal status set to `allocated`
3. Success message appears
4. Activity log entry created

### 9.5 Duplicate allocation protection

Steps:

1. Try allocating same proposal again

Expected:

1. API rejects with message: proposal already allocated
2. No duplicate allocation created

### 9.6 Activity logs verification

Steps:

1. Open System Logs
2. Confirm entries for registration, login, proposal actions, AI matching, allocation creation, user updates

Expected:

1. Logs sorted latest-first
2. Details payload is present for key actions

---

## 10. API-Level Test Checklist

Use Postman or PowerShell.

### 10.1 Auth APIs

1. `POST /api/auth/register`
2. `POST /api/auth/login`
3. `GET /api/auth/profile` (with token)
4. `PUT /api/auth/profile` (with token)

### 10.2 Proposal APIs

1. `POST /api/proposals` (student only)
2. `GET /api/proposals/my` (student only)
3. `GET /api/proposals` (admin/supervisor only)
4. `GET /api/proposals/:id`
5. `PATCH /api/proposals/:id`
6. `DELETE /api/proposals/:id`

### 10.3 AI and allocation APIs

1. `POST /api/ai/match/:proposalId` (admin only)
2. `POST /api/allocations` (admin only)
3. `GET /api/allocations` (authenticated)
4. `GET /api/allocations/proposal/:proposalId`
5. `PATCH /api/allocations/:id` (admin only)

### 10.4 User and log APIs

1. `GET /api/users` (admin only)
2. `PATCH /api/users/:id` (admin only)
3. `DELETE /api/users/:id` (admin only)
4. `GET /api/logs` (admin only)

Header requirement for protected APIs:

1. `Authorization: Bearer <token>`

---

## 11. Authorization Matrix (Must Pass)

1. Student allowed:
1. `/dashboard`
1. `/proposals`
1. `/proposals/new`
1. `/proposals/:id` for own proposals

1. Student blocked:
1. `/admin/*`
1. `/supervisor/reviews`

1. Supervisor allowed:
1. `/dashboard`
1. `/supervisor/reviews`
1. proposal review updates

1. Supervisor blocked:
1. `/admin/*`
1. student proposal creation pages

1. Admin allowed:
1. `/dashboard`
1. `/admin/users`
1. `/admin/matching`
1. `/admin/logs`
1. user and allocation management APIs

---

## 12. Negative and Edge Case Testing

### 12.1 Input validation

1. Empty required fields
2. Invalid email format
3. password length < 6
4. invalid Mongo ID in route params

### 12.2 Data consistency

1. Delete user involved in allocation and verify system behavior
2. Verify proposal status changes on allocation create/update
3. Verify allocation unique index on `proposalId` prevents duplicates

### 12.3 Concurrency tests

1. Two admins attempt allocating same proposal at same time

Expected:

1. One succeeds
2. Other fails due to unique constraint / already allocated check

### 12.4 Token/session tests

1. Remove token from localStorage and access protected page
2. Use invalid token manually

Expected:

1. Redirect to login or unauthorized response

---

## 13. Regression Suite (Run Before Any Release)

Run these minimum checks every release:

1. Register and login for each role
2. Student create/edit/delete pending proposal
3. Admin AI match and allocate
4. Supervisor review and save feedback
5. Student cannot modify allocated proposal
6. Admin user role update and delete
7. Logs page loads and includes fresh actions
8. Role-based route protection for all role/page combinations

---

## 14. Troubleshooting Guide

### 14.1 Backend fails to start

Check:

1. Missing env vars (`MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`)
2. MongoDB connectivity
3. Port conflicts (`5000`)

### 14.2 Frontend shows API errors

Check:

1. backend is running
2. frontend `VITE_API_URL` if custom backend URL is used
3. browser localStorage token validity

### 14.3 AI matching fails

Check:

1. `GEMINI_API_KEY` exists and is valid
2. network access for Gemini
3. fallback matcher output if AI unavailable

### 14.4 Authorization issues

Check:

1. logged-in user role
2. token corresponds to expected account
3. route protection in frontend and backend

---

## 15. Test Reporting Template

Use this format to track execution.

```md
# Test Execution Report

Date:
Build/Commit:
Tester:

## Summary

- Total Cases:
- Passed:
- Failed:
- Blocked:

## Failed Cases

1. Test ID:
2. Role:
3. Steps:
4. Actual Result:
5. Expected Result:
6. Severity:
7. Evidence (screenshot/log/API response):

## Notes

-
```

---

## 16. Quick Execution Checklist

When short on time, run this condensed flow:

1. Start server and client
2. Register one student, one supervisor, one admin
3. Student creates proposal
4. Admin runs AI match and allocates
5. Supervisor adds review
6. Student verifies allocated lock
7. Admin verifies logs
8. Validate role-based access for one blocked page per role

If all eight pass, your core platform workflow is functionally healthy.

---

## 17. Complete Functionality Breakdown

This section explains what each feature does in the product, how users interact with it, and what system rules apply.

### 17.1 Authentication and Session Management

Features:

1. User registration with role selection (student, supervisor, admin)
2. User login with email and password
3. JWT token issuance after successful login/register
4. Session restore from local storage token
5. Logout and token cleanup

Business rules:

1. Email must be valid and unique
2. Password minimum length is 6
3. Role must be one of student, supervisor, admin
4. Protected pages require a valid token

User-visible behavior:

1. Invalid credentials show clear error message
2. Unauthorized users are redirected to login or dashboard based on guard rules

### 17.2 Role-Based Dashboard System

Features:

1. Automatic role-based dashboard routing after login
2. Student dashboard for proposal tracking
3. Supervisor dashboard for assigned projects and expertise profile
4. Admin dashboard for platform-wide operational summary

Business rules:

1. Role determines accessible routes and navigation items
2. Non-permitted routes are blocked by frontend guards and backend authorization

### 17.3 Student Module

Features:

1. Create proposal with title, abstract, and keywords
2. View own proposals list
3. Open and edit own proposal detail
4. Delete own proposal (if allowed)
5. View proposal status lifecycle

Proposal lifecycle statuses:

1. pending
2. allocated
3. rejected

Business rules:

1. Student can only see own proposals in student views
2. Allocated proposals cannot be modified or deleted by student
3. Validation enforced for title, abstract, and keywords

### 17.4 Supervisor Module

Features:

1. View only assigned allocations
2. Review assigned proposal with score, notes, and status updates
3. Update personal expertise keywords

Business rules:

1. Supervisor can review only proposals allocated to that supervisor
2. Review score must be valid numeric range
3. Supervisor cannot access admin management routes

Review data captured:

1. reviewScore
2. reviewNotes
3. reviewedBy
4. reviewedAt
5. proposal status (allocated, rejected, pending)

### 17.5 Admin Module

Features:

1. View all users
2. Update user role and profile fields
3. Delete user account
4. Run AI matching against a selected proposal
5. Allocate a supervisor to a proposal
6. View system activity logs
7. View operational summary (users, proposals, allocations)

Business rules:

1. Admin-only access for user management, AI matching, allocation creation, logs
2. One proposal can have only one allocation
3. Allocation creation updates proposal status to allocated

### 17.6 AI Matching Module

Features:

1. Admin selects proposal and runs AI match
2. System returns ranked supervisors with match score and reason
3. Admin confirms final supervisor via Allocate action

Matching behavior:

1. If Gemini API key is configured, AI-generated ranking is used
2. If Gemini API key is missing or AI fails, fallback keyword overlap ranking is used

Allocation payload requirements:

1. proposalId
2. supervisorId
3. studentId
4. matchScore

### 17.7 Allocation Module

Features:

1. Create allocation
2. View all allocations
3. View allocation by proposal
4. Update allocation status (confirmed or rejected)

Business rules:

1. proposalId must exist
2. supervisorId must exist
3. studentId must exist
4. matchScore must be in valid range
5. Duplicate allocation for same proposal is not allowed

### 17.8 Activity Logging Module

Features:

1. Logs user registration and login
2. Logs proposal create, update, delete
3. Logs AI match generation
4. Logs allocation create and update
5. Logs admin user management actions

Admin observability:

1. Logs are viewable only by admin
2. Log list is sorted newest first
3. Each record includes action, actor, timestamp, and details payload

---

## 18. End-to-End Role Journeys

### 18.1 Student Journey

1. Register or login as student
2. Open dashboard and review counts
3. Submit proposal
4. Edit proposal while pending
5. Wait for admin allocation
6. After allocation, monitor status and read review feedback

### 18.2 Supervisor Journey

1. Login as supervisor
2. Open dashboard and review assigned projects
3. Open Review Center
4. Score proposal and add notes
5. Save review
6. Update expertise profile as needed

### 18.3 Admin Journey

1. Login as admin
2. Monitor platform summary
3. Manage users and roles
4. Run AI matching for selected proposals
5. Confirm allocation choice
6. Track audit trail in logs

---

## 19. Data and Validation Rules Reference

### 19.1 User Rules

1. Unique email required
2. Password min length 6
3. Role enum: student, supervisor, admin
4. Supervisor expertise keywords optional but recommended

### 19.2 Proposal Rules

1. Title minimum 5 characters
2. Abstract minimum 20 characters
3. Keywords required
4. studentId required for ownership and allocation flow

### 19.3 Allocation Rules

1. proposalId, supervisorId, studentId required
2. matchScore between 0 and 100
3. Unique allocation per proposal

### 19.4 Authorization Rules

1. Student can manage own proposals only
2. Supervisor can review assigned proposals
3. Admin has full management permissions

---

## 20. Known Operational Pitfalls and Safeguards

1. Running server from wrong terminal/folder can leave stale code active
2. Port 5000 may stay occupied by an old process after code changes
3. Proposals with missing studentId break allocation requests
4. Browser tokens may represent a different user than expected; re-login when switching roles

Recommended safeguards:

1. Restart backend after route/auth changes
2. Verify health endpoint before UI retesting
3. Confirm current user via profile API when debugging role issues
4. Keep test fixtures consistent (student-supervisor-admin mapping)

---

## 21. One-Page Feature Summary

1. Students submit and track proposals
2. Supervisors review assigned proposals and maintain expertise profile
3. Admins manage users, run AI matching, create allocations, and inspect logs
4. JWT auth and role-based guards protect all critical routes
5. Allocation and review lifecycle creates an auditable, traceable FYP supervision workflow
