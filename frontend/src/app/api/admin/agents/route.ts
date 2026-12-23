import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "../../../../lib/supabase";

export async function GET(request: Request) {
  try {
    const token = request.headers
      .get("authorization")
      ?.match(/^Bearer (.+)$/i)?.[1];

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const authClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Invalid session" },
        { status: 401 }
      );
    }

    // Only admins can retrieve the agent list.
    const { data: roleData, error: roleError } =
      await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .single();

    if (roleError || roleData?.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // Retrieve registered agent IDs.
    const { data: agentRoles, error: agentsError } =
      await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "agent");

    if (agentsError) {
      throw agentsError;
    }

    // Retrieve registered account emails.
    const { data: usersData, error: usersError } =
      await supabase.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });

    if (usersError) {
      throw usersError;
    }

    const agents = (agentRoles || [])
      .map((agent) => {
        const account = usersData.users.find(
          (item) => item.id === agent.user_id
        );

        return account
          ? {
              id: account.id,
              email: account.email || "No email",
            }
          : null;
      })
      .filter((agent) => agent !== null);

    return NextResponse.json({ agents });
  } catch (error) {
    console.error("Load agents error:", error);

    return NextResponse.json(
      { error: "Unable to load agents." },
      { status: 500 }
    );
  }
}