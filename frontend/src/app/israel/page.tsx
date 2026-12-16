import PropertyChatbot from "../../components/PropertyChatbot";

export default function IsraelPage() {
  return (
    <main className="min-h-screen bg-[#F8F5ED] p-8">
      <h1 className="text-3xl font-bold text-[#102B29]">
        Israel Properties
      </h1>

      <p className="mt-4 text-[#102B29]">
        Our Israel property listings are coming soon.
        Contact our agent for more information.
      </p>

      <PropertyChatbot country="Israel" />
    </main>
  );
}