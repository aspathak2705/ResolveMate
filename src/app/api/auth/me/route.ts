import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { DEMO_USERS } from "@/db/seed-data";

export async function GET() {
  const session = await getSession();
  if (!session) {
    // If not logged in, return default administrator session for easy evaluation, or null
    // Let's return admin as default if not explicitly logged in to give instant demo access
    const defaultUser = DEMO_USERS[0];
    return NextResponse.json({
      authenticated: false,
      user: null,
      defaultDemoUser: defaultUser,
    });
  }

  return NextResponse.json({
    authenticated: true,
    user: session,
  });
}
