"use server";

import { redirect } from "next/navigation";
import { completeNewUserOnboarding } from "@/lib/auth/service";
import {
  requireVerifiedAuthSession,
  revokeCurrentSession,
} from "@/lib/auth/session";

export async function completeWelcomeAction() {
  const auth = await requireVerifiedAuthSession("/welcome");
  await completeNewUserOnboarding(auth.user.id);
  redirect("/workspace");
}

export async function signOutAction() {
  await revokeCurrentSession();
  redirect("/login");
}

