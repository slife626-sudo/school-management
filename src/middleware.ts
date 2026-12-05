import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// লগইন ছাড়া যে পেজগুলো খোলা যায় (পাবলিক ওয়েবসাইট)
const PUBLIC = [
  "/login",
  "/setup",
  "/result",
  "/notice",
  "/media",
  "/p",
  "/committee",
  "/faculty",
  "/videos",
  "/publications",
  "/gallery",
  "/admission",
  "/contact",
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/" || PUBLIC.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }

  const token = req.cookies.get("sms_session")?.value;
  const secret = process.env.AUTH_SECRET;
  if (token && secret) {
    try {
      await jwtVerify(token, new TextEncoder().encode(secret));
      return NextResponse.next();
    } catch {
      /* fall through */
    }
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|ico)$).*)"],
};
