import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";
import nodemailer from "nodemailer";

export const dynamic = "force-dynamic";

let clientPromise: Promise<MongoClient> | null = null;

async function getMongoClient() {
  if (clientPromise) return clientPromise;
  
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined");
  }

  if (!(globalThis as any)._mongoClientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI);
    (globalThis as any)._mongoClientPromise = client.connect();
  }
  clientPromise = (globalThis as any)._mongoClientPromise;
  return clientPromise!;
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Validate basic inputs
    if (!data.name || !data.phone || !data.loanAmount || !data.emi) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 1. Save to MongoDB
    try {
      const client = await getMongoClient();
      const db = client.db("emi-calculator");
      const collection = db.collection("calculations");

      await collection.insertOne({
        ...data,
        timestamp: new Date(),
      });
    } catch (dbError) {
      console.error("Database Error:", dbError);
      // We continue even if DB fails, to try and send the email
    }

    // 2. Send Email Notification
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.COMPANY_EMAIL) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.EMAIL_HOST || "smtp.gmail.com",
          port: process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT) : 465,
          secure: process.env.EMAIL_PORT === "465",
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
          },
        });

        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: process.env.COMPANY_EMAIL,
          subject: `New EMI Calculation from ${data.name}`,
          html: `
            <h2>New EMI Calculation Lead</h2>
            <p><strong>Name:</strong> ${data.name}</p>
            <p><strong>Phone:</strong> ${data.phone}</p>
            <h3>Loan Details:</h3>
            <ul>
              <li><strong>Loan Amount:</strong> $${data.loanAmount.toFixed(2)}</li>
              <li><strong>Interest Rate:</strong> ${data.interestRate}%</li>
              <li><strong>Tenure:</strong> ${data.tenure} ${data.tenureType}</li>
            </ul>
            <h3>Results:</h3>
            <ul>
              <li><strong>Monthly EMI:</strong> $${data.emi.toFixed(2)}</li>
              <li><strong>Total Interest:</strong> $${data.totalInterest.toFixed(2)}</li>
              <li><strong>Total Payment:</strong> $${data.totalPayment.toFixed(2)}</li>
            </ul>
          `,
        };

        await transporter.sendMail(mailOptions);
      } catch (emailError) {
        console.error("Email Error:", emailError);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
