import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser } from "./data";

const cookieName = "viankax_user";

export async function currentUser() {
  const email = cookies().get(cookieName)?.value;
  return getSessionUser(email);
}

export function setSession(email: string) {
  cookies().set(cookieName, email, {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });
}

export function clearSession() {
  cookies().delete(cookieName);
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}
