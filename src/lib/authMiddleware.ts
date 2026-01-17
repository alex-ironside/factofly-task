import { NextRequest } from "next/server";
import { verifyToken } from "./auth";

export function getAuthUser(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.substring(7);
  return verifyToken(token);
}

export function requireAuth(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}
