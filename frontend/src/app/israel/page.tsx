"use client";

import Link from "next/link";
import PropertyChatbot from "../../components/PropertyChatbot";
import { properties } from "../../data/properties";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "../../lib/supabase-browser";

export default function IsraelPage() {
  const [databaseProperties, setDatabaseProperties] = useState<any[]>([]);

  const allIsraelProperties = [
    ...properties.filter((property) => property.country === "Israel"),
    ...databaseProperties,
  ];

  useEffect(() => {
    async function loadProperties() {
      const { data, error } = await supabaseBrowser
        .from("properties")
        .select("*")
        .eq("country", "Israel")
        .eq("status", "Approved");

      if (error) {
        console.error("Error loading Israel properties:", error);
        return;
      }

      setDatabaseProperties(data || []);
    }

    loadProperties();
  }, []);

  const israelProperties = properties.filter(
    (property) => property.country === "Israel"
  );

  return (
    <main className="min-h-screen bg-[#F8F5ED] p-8 text-[#102B29]">
      <div className="mx-auto max-w-6xl">

  <div className="mb-8 text-center">

  <Link
    href="/"
    className="mb-6 inline-block rounded-lg bg-[#102B29] px-5 py-3 text-white hover:bg-[#1B403C]"
  >
    ← Back to Home
  </Link>

  <h1 className="text-3xl font-bold">
    Israel Properties
  </h1>

  <p className="mt-4">
    Discover properties in Israel with ShalomBayit HomeMatch AI.
  </p>

</div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {allIsraelProperties.map((property) => (
            <div
              key={property.id}
              className="rounded-xl bg-white p-6 shadow-md"
            >
            {property.image ? (
  <img
    src={property.image}
    alt={property.name}
    className="mb-4 h-56 w-full rounded-xl object-cover"
  />
) : (
  <div className="mb-4 flex h-56 w-full items-center justify-center rounded-xl bg-[#EDE9DF] text-[#102B29]">
    No image available
  </div>
)}
              

              <h2 className="mt-2 text-xl font-bold">
                {property.name}
              </h2>

              <p className="mt-2">
                {property.location} | {property.type}
              </p>

              <p className="mt-3 text-sm">
                {property.description}
              </p>

              <Link
                href={property.href || "/inquiry"}
                className="mt-5 inline-block rounded-lg bg-[#102B29] px-5 py-3 text-white"
              >
                View Property Details
              </Link>
            </div>
          ))}
        </div>

        {allIsraelProperties.length === 0 && (
          <p className="mt-8">
            Israel property listings will be added soon.
          </p>
        )}

        <div className="mt-12">
          <PropertyChatbot country="Israel" />
        </div>
      </div>
    </main>
  );
}