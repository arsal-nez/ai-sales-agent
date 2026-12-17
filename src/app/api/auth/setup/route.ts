import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hash } from "bcryptjs";

export async function POST() {
  const existing = await prisma.adminUser.findFirst();
  if (existing) {
    return NextResponse.json({ message: "Admin user already exists" }, { status: 200 });
  }

  const hashedPassword = await hash("admin123", 12);
  const user = await prisma.adminUser.create({
    data: {
      email: "admin@skillsprint.com",
      hashedPassword,
      name: "Admin",
    },
  });

  return NextResponse.json({ message: "Admin user created", id: user.id });
}
