import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { generateId, getInitials } from "@/lib/utils";
import type { User } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const { name, email, password, position, company } = await request.json();

    const errors: Record<string, string> = {};
    if (!name || name.trim().length < 2) errors.name = "Name must be at least 2 characters";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errors.email = "Please enter a valid email address";
    if (!password || password.length < 6)
      errors.password = "Password must be at least 6 characters";

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ errors }, { status: 422 });
    }

    const existing = db.users.findByEmail(email);
    if (existing) {
      return NextResponse.json(
        { errors: { email: "An account with this email already exists" } },
        { status: 409 }
      );
    }

    const hashedPassword = hashPassword(password);

    const user: User = {
      id: generateId(),
      email,
      password: hashedPassword,
      name,
      avatar: getInitials(name),
      role: "developer",
      position: position || "",
      company: company || "",
      bio: "",
      skills: [],
      completedAssessments: [],
      certificates: [],
      createdAt: new Date().toISOString(),
    };

    db.users.create(user);

    const { password: _, ...safeUser } = user;
    return NextResponse.json({ user: safeUser, message: "Account created successfully!" }, { status: 201 });
  } catch (error) {
    console.error("[auth/register] Unhandled error:", error);
    return NextResponse.json(
      {
        errors: {
          form: error instanceof Error ? error.message : "Something went wrong. Please try again.",
        },
      },
      { status: 500 }
    );
  }
}
