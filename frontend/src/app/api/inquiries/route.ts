import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      full_name,
      email,
      phone,
      country,
      property_name,
      message,
    } = body;

    if (
      typeof full_name !== "string" ||
      !full_name.trim() ||
      typeof email !== "string" ||
      !email.includes("@") ||
      typeof message !== "string" ||
      !message.trim() ||
      !["Philippines", "Israel"].includes(country)
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("inquiries")
      .insert({
        full_name,
        email,
        phone: phone || null,
        country,
        property_name: property_name || null,
        message,
      });

    if (error) {
      return NextResponse.json(
        { error: "Unable to save inquiry." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Inquiry submitted successfully!" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}