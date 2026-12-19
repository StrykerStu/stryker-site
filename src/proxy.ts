import { NextResponse, type NextRequest } from "next/server";

/**
 * Optional password for previews on a public domain. Off unless PREVIEW_PASSWORD is set in Vercel.
 * Any user name works; only the password is checked. Remove the variable to open the site.
 */
export function proxy(req: NextRequest) {
  const password = process.env.PREVIEW_PASSWORD;
  if (!password) return NextResponse.next();
  const auth = req.headers.get("authorization") ?? "";
  const [scheme, encoded] = auth.split(" ");
  if (scheme === "Basic" && encoded) {
    const decoded = atob(encoded);
    if (decoded.slice(decoded.indexOf(":") + 1) === password) return NextResponse.next();
  }
  return new NextResponse("Password required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Preview", charset="UTF-8"', "X-Robots-Tag": "noindex, nofollow" },
  });
}

export const config = { matcher: "/((?!_next/static|_next/image|favicon.ico).*)" };
