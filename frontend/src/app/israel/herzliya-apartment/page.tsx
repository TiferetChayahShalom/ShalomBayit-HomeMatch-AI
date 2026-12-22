import Link from "next/link";
import { properties } from "../../../data/properties";

export default function HerzliyaApartmentPage() {
  const property = properties.find(
    (item) => item.id === "herzliya-apartment-sample"
  );

  if (!property) {
    return <main className="p-8">Property not found.</main>;
  }

  return (
    <main className="min-h-screen bg-[#F8F5ED] p-8 text-[#102B29]">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/israel"
          className="font-semibold underline"
        >
          ← Back to Israel Properties
        </Link>

        <div className="mt-8 rounded-2xl bg-white p-8 shadow-md">
        <img
            src={property.image}
            alt={property.name}
            className="mt-4 h-80 w-full rounded-xl object-cover"
        />
          <p className="font-semibold text-[#A8874A]">
            {property.status}
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            {property.name}
          </h1>

          <p className="mt-3">
            {property.location}, {property.country}
          </p>

          <p className="mt-6 leading-7">
            {property.description}
          </p>

          <div className="mt-8">
            <h2 className="text-xl font-bold">
              Property Information
            </h2>
            <p className="mt-3">Property Type: {property.type}</p>
            <p className="mt-2">Listing: {property.developer}</p>
          </div>

          <Link
            href="/inquiry"
            className="mt-8 inline-block rounded-lg bg-[#102B29] px-6 py-3 font-semibold text-white"
          >
            Inquire About This Property
          </Link>
        </div>
      </div>
    </main>
  );
}