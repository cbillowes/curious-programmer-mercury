import { NextResponse, type NextRequest } from "next/server";

// https://nextjs.org/docs/messages/middleware-to-proxy
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/about") {
    request.nextUrl.pathname = "/resume";
    return NextResponse.redirect(request.nextUrl);
  }

  return NextResponse.next();
}
