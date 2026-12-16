"use client";

import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { properties } from "../../data/properties";

export default function InquiryPage() {
  const [country, setCountry] = useState("Philippines");
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const selectedCountry = params.get("country");

  if (
    selectedCountry === "Israel" ||
    selectedCountry === "Philippines"
  ) {
    setCountry(selectedCountry);
  }
}, []);
  const [propertyName, setPropertyName] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [success, setSuccess] = useState(false);

  const inputStyle =
  "block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-[#102B29]";

const labelStyle =
  "block mb-1 p-0 text-left text-sm font-semibold text-[#102B29] whitespace-normal";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);

    setLoading(true);
    setFeedback("");
    setSuccess(false);

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: formData.get("full_name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          country: country,
          property_name: propertyName,
          message: formData.get("message"),
        }),
      });

      if (!response.ok) {
        throw new Error("Submission failed");
      }

      setSuccess(true);
      setFeedback(
        "Thank you! Your inquiry has been submitted successfully."
      );

      form.reset();
      setCountry("Philippines");
      setPropertyName("");
    } catch {
      setFeedback(
        "Unable to submit your inquiry. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F8F5ED] text-[#102B29]">
      <header className="bg-[#102B29] px-4 py-5 text-center">
        <h1 className="text-2xl font-bold text-[#D6B77C]">
          ShalomBayit HomeMatch AI
        </h1>

        <p className="mt-1 text-sm text-[#F8F5ED]">
          Find a Home. Build Your Future.
        </p>
      </header>

      <section className="mx-auto w-full max-w-xl px-4 py-6 text-left">
        <Link href="/" className="text-sm font-semibold">
          ← Back to Home
        </Link>

        <h2 className="mt-4 text-2xl font-bold">
          Property Inquiry
        </h2>

        <p className="mb-5 mt-2 text-sm">
          Interested in a property? Send us your inquiry
          and we will get in touch with you.
        </p>

        <form
  onSubmit={handleSubmit}
  className="inquiry-form flex flex-col gap-4 rounded-xl bg-white p-5 shadow-md"
>
          <div>
            <label htmlFor="full_name" className={labelStyle}>
              Full Name *
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              required
              maxLength={150}
              placeholder="Enter your full name"
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="email" className={labelStyle}>
              Email Address *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              maxLength={254}
              placeholder="Enter your email"
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="phone" className={labelStyle}>
              Phone / WhatsApp
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              maxLength={40}
              placeholder="Enter your contact number"
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="country" className={labelStyle}>
              Country *
            </label>
            <select
              id="country"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setPropertyName("");
              }}
              className={inputStyle}
            >
              <option value="Philippines">Philippines</option>
              <option value="Israel">Israel</option>
            </select>
          </div>

          <div>
            <label htmlFor="property" className={labelStyle}>
              Interested Property
            </label>
            <select
              id="property"
              value={propertyName}
              onChange={(e) =>
                setPropertyName(e.target.value)
              }
              className={inputStyle}
            >
              <option value="">
                Select a property (optional)
              </option>

              {properties
                .filter((p) => p.country === country)
                .map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label htmlFor="message" className={labelStyle}>
              Message *
            </label>
            <textarea
              id="message"
              name="message"
              required
              rows={4}
              maxLength={3000}
              placeholder="Tell us what you are looking for..."
              className={inputStyle}
            />
          </div>

          <div className="flex items-start gap-2">
            <input
              id="consent"
              type="checkbox"
              required
              className="mt-1 h-4 w-4 shrink-0 accent-[#102B29]"
            />

            <label htmlFor="consent" className="text-sm leading-5">
              I agree to be contacted regarding my property inquiry.
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#D6B77C] py-3 font-bold text-[#102B29] hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Inquiry"}
          </button>

          {feedback && (
            <p
              role="status"
              className={
                success
                  ? "text-center text-sm font-semibold text-green-700"
                  : "text-center text-sm font-semibold text-red-600"
              }
            >
              {feedback}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}