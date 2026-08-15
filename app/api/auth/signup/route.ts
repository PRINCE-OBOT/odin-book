import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { signToken } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { signupSchema } from "@/app/lib/validation/signup";

export async function POST(request: Request) {
  const body = await request.json();
  const result = signupSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 }
    );
  }

  try {
    const { email, password, username, firstName, lastName } = result.data;

    const emailExist = await prisma.user.findFirst({ where: { email } });
    if (emailExist) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 409 }
      );
    }

    const usernameExist = await prisma.user.findFirst({ where: { username } });
    if (usernameExist) {
      return NextResponse.json(
        { error: "Username already in use" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, username, passwordHash, firstName, lastName }
    });

    const token = await signToken({ userId: user.id });

    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName
        }
      },
      { status: 201 }
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });

    return response;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
