import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { properties } from "../../../data/properties";

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const property = properties.find((p) => p.id === id);

  if (!property) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#F8F5ED] text-[#102B29]">

      <header className="bg-[#102B29] p-6 text-[#D6B77C]">
        <h1 className="text-2xl font-bold">
          ShalomBayit HomeMatch AI
        </h1>
        <p>Find a Home. Build Your Future.</p>
      </header>

      <section className="mx-auto max-w-6xl p-8">

        <Link href="/philippines">
          ← Back to Philippines Properties
        </Link>

        <h1 className="mt-6 text-4xl font-bold">
          {property.name}
        </h1>

        <p className="mt-2 text-lg">
          {property.location} | {property.developer}
        </p>

        <Image
          src={property.image}
          alt={property.name}
          width={1200}
          height={700}
          className="mt-6 w-full rounded-xl"
        />

        <div className="mt-8 rounded-xl bg-white p-8 shadow-lg">

          <h2 className="text-2xl font-bold">
            Project Overview
          </h2>

          <p className="mt-4">
            {property.description}
          </p>

          <h2 className="mt-8 text-2xl font-bold">
            Project Information
          </h2>

          <p className="mt-4">
            Developer: {property.developer}
          </p>

          <p>Location: {property.location}</p>
          <p>Property Type: {property.type}</p>
          <p>Category: {property.status}</p>

          <h2 className="mt-8 text-2xl font-bold">
            Amenities
          </h2>

          <p className="mt-4">
            Detailed amenities coming soon.
          </p>

          <h2 className="mt-8 text-2xl font-bold">
            Unit Types and Floor Plans
          </h2>

          <p className="mt-4">
            Contact us for updated project information.
          </p>

          <p className="mt-8 text-sm">
            Unit availability is subject to confirmation.
          </p>

        </div>

      </section>

      <footer className="bg-[#102B29] p-6 text-center text-[#D6B77C]">
        © 2026 ShalomBayit HomeMatch AI
      </footer>

    </main>
  );
}
