"use client";

import Link from "next/link";
import Image from "next/image";
import { properties } from "../../data/properties";
import PropertyChatbot from "../../components/PropertyChatbot";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "../../lib/supabase-browser";

export default function PhilippinesPage() {
    const [databaseProperties, setDatabaseProperties] = useState<any[]>([]);
    const allProperties = [
        ...properties,
        ...databaseProperties,
    ];

    useEffect(() => {
        async function loadProperties() {
            const { data, error } = await supabaseBrowser
                .from("properties")
                .select("*")
                .eq("country", "Philippines")
                .eq("status", "Approved");

            if (error) {
                console.error("Error loading Philippines properties:", error);
                return;
            }

            setDatabaseProperties(data || []);
        }

        loadProperties();
    }, []);
    return (
        <main className="min-h-screen bg-[#F8F5ED] text-[#102B29]">
            <header className="bg-[#102B29] p-6 text-[#D6B77C]">
                <h1 className="text-2xl font-bold">
                    ShalomBayit HomeMatch AI
                </h1>
                <p>Find a Home. Build Your Future.</p>
            </header>

            <section className="px-6 py-20 text-center">
                <h2 className="text-4xl font-bold">
                    Philippines Condominiums
                </h2>

                <p className="mt-4 text-lg">
                    Discover premium condominium developments
                    in the Philippines.
                </p>

                <Link
                    href="/"
                    className="mt-8 inline-block rounded-lg bg-[#102B29] px-6 py-3 text-white"
                >
                    Back to Homepage
                </Link>
            </section>

            <section className="px-6 py-12 text-center">
                <h2 className="text-3xl font-bold">
                    Featured Developers
                </h2>

                <div className="mx-auto mt-8 max-w-6xl rounded-xl bg-white p-8 shadow-lg">
                    <h3 className="text-3xl font-bold">
                        DMCI Homes
                    </h3>

                    <p className="mt-4">
                        Explore resort-inspired condominium developments
                        in the Philippines.
                    </p>
                    <div className="mt-8 space-y-10 text-left">

                        {["Pre-Selling", "Ready for Occupancy"].map((status) => (
                            <div key={status} className="col-span-full">

                                <h3 className="mb-6 text-2xl font-bold">
                                    {status} Projects
                                </h3>

                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 whitespace-normal">

                                    {allProperties
                                        .filter((property) =>
                                        (property.availability_status || property.status) === status
                    )
                                        .map((property) => (
                                            <div
                                                key={property.id}
                                                className="flex flex-col w-full min-w-0 rounded-xl bg-[#F8F5ED] p-6 text-left"
                                            >
                                                <Image
                                                    src={property.image || "/images/property-placeholder.webp"}
                                                    alt={property.name}
                                                    width={800}
                                                    height={500}
                                                    className="mb-4 h-56 w-full rounded-lg object-cover"
                                                />

                                                <h4 className="text-xl font-bold">
                                                    {property.name}
                                                </h4>

                                                <p>{property.location}</p>

                                                <p className="mt-3">
                                                    {property.developer}
                                                </p>

                                                <Link
                                                    href={property.href || "/inquiry"}
                                                    className="mt-4 inline-block rounded-lg bg-[#D6B77C] px-5 py-3 font-bold text-[#102B29]"
                                                >
                                                    View Project Details
                                                </Link>

                                            </div>
                                        ))}

                                </div>
                            </div>
                        ))}

                        <p className="text-sm">
                            Unit availability is subject to confirmation.
                        </p>

                    </div>

                </div>
            </section>

            <footer className="bg-[#102B29] p-6 text-center text-[#D6B77C]">
                © 2026 ShalomBayit HomeMatch AI
            </footer>
            <PropertyChatbot country="Philippines" />
        </main>
    );
}