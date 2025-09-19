import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const rootDomain =
  process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

function extractSubdomain(request) {
  const url = new URL(request.url);
  const host = request.headers.get("host") || "";
  const hostname = host.split(":")[0];

  // 👇 1. Check if tenant query param exists
  const tenantFromQuery = url.searchParams.get("tenant");
  if (tenantFromQuery) {
    return tenantFromQuery;
  }

  // 👇 2. Local development environment
  if (url.hostname.includes("localhost") || url.hostname === "127.0.0.1") {
    const fullUrlMatch = url.hostname.match(/^([^.]+)\.localhost$/);
    if (fullUrlMatch && fullUrlMatch[1]) {
      return fullUrlMatch[1];
    }
    return null;
  }

  // 👇 3. Production environment
  const rootDomainFormatted = rootDomain.split(":")[0];

  // Handle preview deployment URLs (tenant---branch-name.vercel.app)
  if (hostname.includes("---") && hostname.endsWith(".vercel.app")) {
    const parts = hostname.split("---");
    return parts.length > 0 ? parts[0] : null;
  }

  // Regular subdomain detection
  const isSubdomain =
    hostname !== rootDomainFormatted &&
    hostname !== `www.${rootDomainFormatted}` &&
    hostname.endsWith(`.${rootDomainFormatted}`);

  return isSubdomain ? hostname.replace(`.${rootDomainFormatted}`, "") : null;
}

export default clerkMiddleware((auth, request) => {
  const { pathname } = request.nextUrl;
  const subdomain = extractSubdomain(request);

  if (subdomain) {
    // If it's root path `/`, rewrite to `/s/[subdomain]`
    if (pathname === "/") {
      return NextResponse.rewrite(new URL(`/s/${subdomain}`, request.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
