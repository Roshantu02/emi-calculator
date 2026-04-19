# EMI Calculator Web Application

A clean, modern, and responsive EMI (Equated Monthly Installment) Calculator built with Next.js, Ant Design, and MongoDB Atlas.

## Tech Stack
- **Frontend**: Next.js ( App Router), Tailwind CSS, Ant Design
- **Database**: MongoDB Atlas
- **Email**: Nodemailer (SMTP)

## Features
- Calculate Monthly EMI, Total Interest, and Total Payment.
- Interactive and modern UI with custom theme colors (Blue & Orange).
- Captures user details (Name & Phone) and saves the calculation to MongoDB.
- Sends an email notification with the captured lead details to the company.

## Setup Instructions

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB Atlas** account (Free tier)
- **Gmail Account** (or other SMTP service) with App Passwords enabled.

### 2. Environment Variables
Rename `.env.local.example` or create a new `.env.local` file in the root directory and add the following variables:

```env
# MongoDB Atlas Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/

# Email Configuration (for sending emails)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Destination Email (where leads will be sent)
COMPANY_EMAIL=company-destination@example.com
```

### 3. Installation
Run the following commands to install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the result.

## Deployment to Vercel

1. Push your code to a GitHub repository.
2. Go to [Vercel](https://vercel.com/) and create a new project.
3. Import your GitHub repository.
4. Add the Environment Variables (`MONGODB_URI`, `EMAIL_USER`, `EMAIL_PASS`, `COMPANY_EMAIL`) in the Vercel dashboard during setup.
5. Click **Deploy**.

Vercel will automatically build and deploy your application.
