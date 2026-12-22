import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabase } from "../../../lib/supabase";

function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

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
      full_name.length > 150 ||
      typeof email !== "string" ||
      email.length > 254 ||
      !email.includes("@") ||
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 5000 ||
      !["Philippines", "Israel"].includes(country)
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    // Save inquiry in Supabase first
    const { error } = await supabase
      .from("inquiries")
      .insert({
        full_name: full_name.trim(),
        email: email.trim(),
        phone:
          typeof phone === "string"
            ? phone.trim() || null
            : null,
        country,
        property_name:
          typeof property_name === "string"
            ? property_name.trim() || null
            : null,
        message: message.trim(),
      });

    if (error) {
      console.error("Inquiry database error:", error);

      return NextResponse.json(
        { error: "Unable to save inquiry." },
        { status: 500 }
      );
    }

    // Send professional email notification
    const apiKey = process.env.RESEND_API_KEY;
    const recipient = process.env.ADMIN_NOTIFICATION_EMAIL;

    if (apiKey && recipient) {
      const resend = new Resend(apiKey);

      const safeName = escapeHtml(full_name.trim());
      const safeEmail = escapeHtml(email.trim());
      const safePhone = escapeHtml(phone || "Not provided");
      const safeCountry = escapeHtml(country);
      const safeProperty = escapeHtml(
        property_name || "Not specified"
      );
      const safeMessage = escapeHtml(message.trim()).replace(
        /\r?\n/g,
        "<br>"
      );

      const siteUrl = (
        process.env.NEXT_PUBLIC_SITE_URL || ""
      ).replace(/\/+$/, "");

      const dashboardLink = siteUrl
        ? `${siteUrl}/admin/dashboard`
        : "";

      const { error: emailError } = await resend.emails.send({
        from: "ShalomBayit HomeMatch AI <onboarding@resend.dev>",
        to: [recipient],
        replyTo: email.trim(),
        subject: `New Inquiry: ${full_name.trim()} - ShalomBayit HomeMatch AI`,

        html: `
          <div style="background-color:#f4f2eb;padding:30px 12px;font-family:Arial,sans-serif;">
            <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:12px;overflow:hidden;">

              <div style="background:#102B29;padding:30px;text-align:center;">
  <h1 style="color:#D6B77C;margin:0 auto;font-size:27px;text-align:center;width:100%;">
    ShalomBayit
  </h1>
  <p style="color:#ffffff;margin:8px 0 0;font-size:13px;letter-spacing:2px;text-align:center;">
    HOMEMATCH AI
  </p>
  <p style="color:#ffffff;margin:12px 0 0;font-size:13px;text-align:center;">
    Find a Home. Build Your Future.
  </p>
</div>
              <div style="padding:30px;">
                <h2 style="color:#102B29;margin-top:0;">
                  New Customer Inquiry
                </h2>

                <p style="color:#555;line-height:1.6;">
                  A new potential buyer has contacted you through your website.
                  Please review the inquiry and follow up.
                </p>

                <div style="background:#F8F5ED;border-left:4px solid #D6B77C;padding:18px;margin:24px 0;">
                  <h3 style="color:#102B29;margin-top:0;">
                    Customer Details
                  </h3>

                  <p><strong>Name:</strong> ${safeName}</p>
                  <p><strong>Email:</strong> ${safeEmail}</p>
                  <p><strong>Phone:</strong> ${safePhone}</p>
                  <p><strong>Country:</strong> ${safeCountry}</p>
                  <p><strong>Interested Property:</strong> ${safeProperty}</p>
                </div>

                <h3 style="color:#102B29;">
                  Customer Message
                </h3>

                <div style="background:#f8f8f8;padding:18px;border-radius:8px;color:#444;line-height:1.7;">
                  ${safeMessage}
                </div>

                <p style="color:#102B29;font-weight:bold;margin-top:25px;">
                  Please follow up with this customer.
                </p>

                ${
                  dashboardLink
                    ? `
                      <div style="text-align:center;margin:30px 0;">
                        <a href="${escapeHtml(dashboardLink)}"
                           style="background:#D6B77C;color:#102B29;text-decoration:none;padding:14px 25px;border-radius:7px;font-weight:bold;display:inline-block;">
                          Open Admin Dashboard
                        </a>
                      </div>
                    `
                    : ""
                }
              </div>

              <div style="background:#102B29;padding:20px;text-align:center;">
                <p style="color:#D6B77C;font-weight:bold;margin:0;">
                  ShalomBayit HomeMatch AI
                </p>
                <p style="color:#ffffff;font-size:12px;margin-bottom:0;">
                  Find a Home. Build Your Future.
                </p>
              </div>

            </div>
          </div>
        `,

        text: `
New Customer Inquiry - ShalomBayit HomeMatch AI

Name: ${full_name}
Email: ${email}
Phone: ${phone || "Not provided"}
Country: ${country}
Property: ${property_name || "Not specified"}

Customer Message:
${message}

Please follow up with this customer.
        `,
      });

      if (emailError) {
        console.error("Resend email error:", emailError);
      }
    }

    return NextResponse.json(
      { message: "Inquiry submitted successfully!" },
      { status: 201 }
    );

  } catch (error) {
    console.error("Inquiry API error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
