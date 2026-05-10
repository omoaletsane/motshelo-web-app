# Motshelo Web App

A modern web-based **Motshelo Savings, Contributions, Loans and Distribution Management System** built with **Next.js**, **Supabase**, and **Tailwind CSS**.

This project was developed to digitise a traditional group savings model that was previously managed through a spreadsheet. The system supports member registration, monthly contributions, savings, payments, loan tracking, cash-in-hand monitoring, first-round loan controls, and December distribution reporting.

---

## 1. Project Overview

The **Motshelo Web App** is designed for a group-based savings arrangement where members contribute monthly, borrow from group funds, repay loans, and receive distributions at the end of the cycle.

The application translates an existing spreadsheet-based model into a structured, auditable, and web-accessible system.

### Main objectives

- Replace manual spreadsheet tracking with a web-based platform.
- Maintain the same business rules used in the spreadsheet.
- Track member contributions, savings, payments, loans, balances and distributions.
- Enforce key Motshelo rules through backend validation.
- Provide a cleaner user interface for entering and updating monthly transactions.
- Prepare the system for GitHub version control and Vercel deployment.

---

## 2. Technology Stack

| Layer 						| Technology 			|
|-------------------------------|-----------------------|
| Frontend 						| Next.js 				|
| UI Styling 					| Tailwind CSS 			|
| Backend/API 					| Next.js API Routes 	|
| Database 						| Supabase PostgreSQL 	|
| Authentication-ready backend 	| Supabase 				|
| Hosting 						| Vercel 				|
| Version Control 				| Git and GitHub 		|
| Local Development 			| Node.js and PowerShell|

---

## 3. Core Features

### Members Management

- Add members.
- View registered members.
- Track active members.
- Member records include:
  - Member number
  - Full name
  - Phone
  - Email
  - Active status

### Monthly Transaction Management

Each member can have one transaction record per month and year.

The monthly transaction includes:

- Contribution
- Savings
- Payment
- Loan taken

The system allows users to return to the same member/month/year and update the record.

This supports real-life workflow where a member may first contribute, then later add savings, make a payment, or take a loan.

### Auto-loading Existing Transactions

When a user selects:

- Member
- Year
- Month

the system checks whether a transaction already exists.

If it exists:

- The form loads the existing values.
- The button changes to **Update Transaction**.

If it does not exist:

- The form starts with default values.
- The button shows **Save Transaction**.

### Dashboard

The dashboard provides live indicators such as:

- Active members
- Total savings
- Loans outstanding
- Cash in hand
- This month’s collections
- Net position
- Recent transactions

### Loan Eligibility Display

The transactions page displays live loan indicators:

- Group cash in hand
- Maximum loan allowed
- Borrower slots left
- First-round loan eligibility status

### December Distribution

The December distribution page follows the spreadsheet logic:

- B/F = November balance
- Payments = outstanding loan balance to be settled
- Loan balance = remaining unpaid amount after December settlement
- Distribution = B/F minus loan balance

---

## 4. Motshelo Business Rulebook

The system is based on the rules extracted from the original Motshelo spreadsheet.

### 4.1 Membership Rules

- The group has 12 members.
- Each member is identified by a member number and full name.
- Members may be marked active or inactive.

### 4.2 Contribution Rules

- The default monthly contribution is **P500.00**.
- Contribution is editable to cater for exceptional cases.
- Contribution cannot be negative.
- A member may miss a contribution for a month.
- If no contribution is recorded, that member’s balance does not increase for that month.

### 4.3 Savings Rules

- Savings are optional.
- Savings can be any amount from P0.00 upward.
- Savings cannot be negative.

### 4.4 Balance Calculation

For each member:

```text
Current Balance = Previous Balance + Contribution + Savings
```

For January:

```text
January Balance = January Contribution + January Savings
```

For February onward:

```text
Current Month Balance = Previous Month Balance + Current Contribution + Current Savings
```

---

### 4.5 Loan Balance Calculation

For each member:

```text
Current Loan Balance = Previous Loan Balance - Payment + Loan Taken
```

For February:

```text
February Loan Balance = January Loan - February Payment + February Loan
```

For March onward:

```text
Current Loan Balance = Previous Loan Balance - Current Payment + Current Loan
```

---

### 4.6 Payment Rules

- Payment cannot be negative.
- Payment cannot exceed the previous loan balance.
- January payment should be zero because there is no previous month loan balance.

---

### 4.7 Group Cash in Hand

Cash in hand is a group-level calculation.

For January:

```text
Cash in Hand = Total Contributions + Total Savings - Total Loans
```

For February to November:

```text
Cash in Hand =
Previous Cash in Hand
+ Total Contributions
+ Total Savings
+ Total Payments
- Total Loans
```

The application validates that new loans do not push group cash below zero.

---

### 4.8 First-Round Loan Rules

The first round of loans applies from January to April.

#### Rules

- Loans are issued in groups of 3 members per month.
- Maximum loan per member during first round is P2,000.00.
- A maximum of 3 members can borrow in a first-round month.
- A member can only receive one first-round loan between January and April.
- Loan approval is based on group cash availability, not the member’s individual accrued balance.

#### Example

If the group has 12 members and each contributes P500.00 in January:

```text
12 members × P500 = P6,000
```

Therefore, in January:

```text
3 members × P2,000 = P6,000
```

This supports the first group of three borrowers.

The same logic applies to February, March and April until all members have received their first-round opportunity.

---

### 4.9 Month Sequence Rule

A member cannot skip prior months.

#### Example

- February cannot be posted before January.
- March cannot be posted before February.
- April cannot be posted before March.

This ensures running balances and loan balances remain accurate.

---

### 4.10 December Distribution Rules

December is treated as a settlement and distribution month.

For each member:

```text
B/F = November Balance
Payment Required = November Loan Balance
December Loan Balance = November Loan Balance - Payment
Distribution = B/F - December Loan Balance
```

Where all loans are fully settled:

```text
December Loan Balance = 0
Distribution = B/F
```

---

# 5. Backend Validation Logic

The backend validation is implemented in:

```text
lib/validations/transactions.ts
```

The backend validates:

- Contribution cannot be negative.
- Savings cannot be negative.
- Payment cannot be negative.
- Loan taken cannot be negative.
- January cannot have payment.
- Payment cannot exceed previous loan balance.
- Loan balance cannot be negative.
- Month sequence must be followed.
- Group cash must not go below zero.
- First-round loan rules are enforced.

The main transaction API is found in:

```text
app/api/transactions/route.ts
```

This route handles both:

- Creating a new transaction
- Updating an existing transaction

The system uses an upsert-style workflow. If a transaction already exists for a member/month/year, it updates that transaction instead of rejecting it.

---

# 6. Database Design

The system uses Supabase PostgreSQL.

## Main tables

### `members`

Stores group members.

#### Typical fields

```text
id
member_no
full_name
phone
email
is_active
created_at
```

---

### `member_transactions`

Stores monthly transaction records.

#### Typical fields

```text
id
member_id
txn_year
month_id
contribution
savings
payment
loan_taken
created_at
```

---

### `months`

Stores month lookup values.

#### Typical fields

```text
id
month_name
```

---

### `audit_logs`

Stores system activity logs.

#### Typical fields

```text
id
action
table_name
record_id
details
created_at
```

---

## Views

The system may use database views such as:

```text
v_member_monthly_positions
v_december_distribution
```

These support reporting, dashboard totals, balances and distribution calculations.

---

# 7. Project Structure

```text
motshelo-web-starter/
│
├── app/
│   ├── api/
│   │   ├── members/
│   │   └── transactions/
│   ├── distribution/
│   ├── members/
│   ├── transactions/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── dashboard/
│   ├── forms/
│   ├── layout/
│   └── tables/
│
├── lib/
│   ├── supabase/
│   └── validations/
│
├── public/
│   └── logo.png
│
├── sql/
│   ├── schema.sql
│   └── policies.sql
│
├── .env.local
├── .gitignore
├── package.json
└── README.md
```
---

# 8. Branding and Styling

The app uses a green-dominant theme to reflect growth, savings and financial progress.

## Branding Elements

The interface includes:

- Group logo positioned at the top-right
- Group payment details displayed beneath the logo

```text
Kamogelo C Matlhola
Orange Money: 72367852
Pay to Cell: 74787625
```

## Logo Placement

The logo should be placed in:

```text
public/logo.png
```

> Note:
> Encrypted `.enc` logo files cannot be used directly in a web application.
> The logo should first be converted to `.png`, `.jpg`, or `.svg`.

## Theme

The system uses:

- Green primary theme
- White dashboard cards
- Soft financial-style layout
- Responsive navigation
- Tailwind CSS utility styling

---

# 9. Local Development Setup

## Prerequisites

Install the following:

- Node.js
- npm
- Git
- VS Code
- Supabase account
- GitHub account

---

## Install Dependencies

Run:

```powershell
npm install
```

---

## Create Environment File

Create:

```text
.env.local
```

Add:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### Important

```text
SUPABASE_SERVICE_ROLE_KEY must never be exposed in frontend code.
```

---

## Run Locally

Run:

```powershell
npm run dev
```

Open:

```text
http://localhost:3000
```

---

# 10. Supabase Setup

## Step 1: Create Supabase Project

Create a new project in Supabase.

---

## Step 2: Run SQL Scripts

Open Supabase SQL Editor and run:

```text
sql/schema.sql
```

Then run:

```text
sql/policies.sql
```

---

## Step 3: Confirm Tables

In Supabase Table Editor, confirm that these exist:

```text
members
member_transactions
months
audit_logs
```

---

## Step 4: Add Environment Variables

Copy the Supabase keys into:

```text
.env.local
```

---

# 11. GitHub Transfer: Code Hosting and Version Control

GitHub is used to host the project source code and manage version control.

---

## Important Before Pushing

Ensure `.gitignore` contains:

```gitignore
node_modules
.next
.env
.env.local
```

This prevents sensitive keys and generated files from being pushed to GitHub.

---

## Initialise Git

```powershell
git init
```

---

## Add Files

```powershell
git add .
```

---

## Commit Files

```powershell
git commit -m "Initial Motshelo Web App"
```

---

## Rename Branch to Main

```powershell
git branch -M main
```

---

## Add GitHub Remote

```powershell
git remote add origin https://github.com/YOUR_USERNAME/motshelo-web-app.git
```

---

## Push to GitHub

```powershell
git push -u origin main
```

Replace:

```text
YOUR_USERNAME
```

with your actual GitHub username.

---

# 12. Vercel Deployment: Public Accessibility

GitHub hosts the source code.

Vercel runs and deploys the application online.

---

## Deployment Steps

1. Go to Vercel.
2. Sign in using GitHub.
3. Click **Add New Project**.
4. Import the GitHub repository.
5. Add environment variables.
6. Deploy the project.

---

## Required Vercel Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

---

## Example Public URL

After deployment, Vercel generates a public link such as:

```text
https://motshelo-web-app.vercel.app
```

This link can be shared with members for inspection and use.

---

# 13. Security Notes

This system handles member financial records and should be secured appropriately.

---

## Current Security Position

The system currently uses the Supabase Service Role Key on the server side.

The Service Role Key:

- Must remain secret
- Must not be committed to GitHub
- Must not be exposed in client-side code
- Must only be used in server-side API routes or server components

---

## Recommended Future Security Improvements

- Add login authentication
- Add role-based access control
- Restrict access to members and administrators
- Improve Row-Level Security (RLS) policies
- Add audit trail viewing
- Add soft-delete instead of permanent deletes
- Add member-specific access to statements

---

# 14. Key Pages

## Dashboard

```text
/
```

Shows:

- Live totals
- Summary cards
- Recent transactions
- Group financial overview

---

## Members

```text
/members
```

Used to:

- Add members
- View members
- Manage member records

---

## Transactions

```text
/transactions
```

Used to:

- Post monthly transactions
- Update existing records
- Track contributions, savings, payments and loans

---

## Distribution

```text
/distribution
```

Displays:

- December settlement calculations
- Final distribution positions
- Outstanding balances

---

# 15. Current Workflow

## Add Members

1. Open Members page
2. Enter member number
3. Enter full name
4. Save member
5. Member becomes available in Transactions page

---

## Post Monthly Transactions

1. Open Transactions page
2. Select member
3. Select year
4. Select month
5. Enter contribution
6. Enter savings
7. Enter payment
8. Enter loan
9. Save transaction

---

## Update Existing Transaction

1. Select the same member
2. Select the same year
3. Select the same month
4. Existing transaction loads automatically
5. Edit contribution, savings, payment or loan
6. Click **Update Transaction**

---

## Review Reports

Use:

- Dashboard
- Distribution page

to monitor totals and member positions.

---

# 16. Portfolio Value

This project demonstrates:

- Digital transformation from spreadsheet to web app
- Financial record management
- Backend validation of business rules
- Database-backed transaction processing
- Supabase integration
- GitHub version control
- Vercel deployment
- Audit-conscious system design
- Data governance thinking
- Real-world community finance use case

---

# 17. Future Enhancements

Possible future improvements include:

- User login and authentication
- Member self-service portal
- Admin and member roles
- Export to Excel
- Export to PDF
- Printable member statements
- SMS or WhatsApp reminders
- Monthly close process
- Loan approval workflow
- Cash-in-hand reports
- Audit log viewer
- Soft-delete controls
- Mobile-first redesign
- Savings and loan charts
- Automatic borrower suggestions
- Second-round loan rules

---

# 18. Disclaimer

This system is a custom-built Motshelo management platform based on a specific group’s spreadsheet and operational rules.

It should be reviewed and tested thoroughly before being used as the official production record system.

Financial records should be:

- Backed up regularly
- Access-controlled
- Reviewed periodically

---

# 19. Author

## Developed By

```text
Oduetse Moaletsane
```

