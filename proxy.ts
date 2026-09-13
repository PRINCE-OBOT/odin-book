import { auth } from "@/auth";
import { NextResponse } from "next/server";

const authRoutes = ["/auth/login", "/auth/signup"];

export async function proxy(request: Request) {
  // const session = await auth();
  // const { pathname } = new URL(request.url);

  // const isAuthRoute = authRoutes.includes(pathname);

  // if(isAuthRoute && session?.user) return NextResponse.redirect(new URL("/", request.url));
  
  // if(isAuthRoute) return  NextResponse.next()
  
  // if(!session?.user) return NextResponse.redirect(new URL("/auth/login", request.url));

  return  NextResponse.next()
}

// The config tell next.js to only invoke the middleware here when the page route run matches the pattern
export const config = {
  matcher: ["/", "/auth/login", "/auth/signup", "/edit-profile", "/post"]
};

