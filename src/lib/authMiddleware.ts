import { NextRequest } from "next/server";
import { verifyToken } from "./auth";

export function getAuthUser(request: NextRequest) {
  const tokenFromCookie = request.cookies.get("token")?.value;
  if (tokenFromCookie) {
    return verifyToken(tokenFromCookie);
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    return verifyToken(token);
  }

  return null;
}

export function requireAuth(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}
