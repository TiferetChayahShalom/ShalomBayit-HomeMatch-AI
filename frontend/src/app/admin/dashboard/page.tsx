"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "../../../lib/supabase-browser";

type Inquiry = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  country: string;
  property_name: string;
  message: string;
  status: string;
  agent_notes: string | null;
  follow_up_date: string | null;
  created_at: string | null;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("All");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const filteredInquiries = inquiries.filter((inquiry) => {
  const matchesStatus =
    statusFilter === "All" ||
    inquiry.status === statusFilter;

  const query = searchQuery.toLowerCase().trim();

  const matchesSearch = [
    inquiry.full_name,
    inquiry.email,
    inquiry.phone,
    inquiry.property_name,
  ].some((value) =>
    String(value ?? "").toLowerCase().includes(query)
  );

  const matchesCountry =
  countryFilter === "All" ||
  inquiry.country === countryFilter;

return matchesStatus && matchesSearch && matchesCountry;
});
  useEffect(() => {
    async function loadInquiries() {
      const { data: { user }, error: authError } =
        await supabaseBrowser.auth.getUser();

      if (authError || !user) {
        router.replace("/admin");
        return;
      }

      const { data, error } = await supabaseBrowser
        .from("inquiries")
        .select("id, full_name, email, phone, country, property_name, message, status, agent_notes, follow_up_date, created_at")
.order("created_at", { ascending: false, nullsFirst: false });

      if (error) {
        setFeedback("Unable to access inquiries.");
      } else {
        setInquiries(data || []);
      }

      setLoading(false);
    }

    loadInquiries();
  }, [router]);
  async function updateStatus(id: string, status: string) {
  setFeedback("");

  const { data, error } = await supabaseBrowser
    .from("inquiries")
    .update({ status })
    .eq("id", id)
    .select("id, status")
    .single();

  if (error || !data) {
    setFeedback("Unable to update inquiry status.");
    return;
  }

  setInquiries((previous) =>
    previous.map((inquiry) =>
      inquiry.id === id
        ? { ...inquiry, status: data.status }
        : inquiry
    )
  );
}

async function saveNotes(inquiryId: string, notes: string) {
  const { data, error } = await supabaseBrowser
    .from("inquiries")
    .update({ agent_notes: notes })
    .eq("id", inquiryId)
    .select("id, agent_notes")
    .single();

  if (error || !data) {
    alert(error?.message || "Unable to save notes.");
    return;
  }
  setInquiries((previous) =>
    previous.map((inquiry) =>
      inquiry.id === inquiryId
        ? { ...inquiry, agent_notes: data.agent_notes }
        : inquiry
    )
  );

  alert("Agent notes saved successfully!");
}
async function saveFollowUpDate(
  inquiryId: string,
  date: string
) {
  const { data, error } = await supabaseBrowser
    .from("inquiries")
    .update({ follow_up_date: date || null })
    .eq("id", inquiryId)
    .select("id, follow_up_date")
    .single();

  if (error || !data) {
    alert(error?.message || "Unable to save follow-up date.");
    return;
  }

  setInquiries((previous) =>
    previous.map((inquiry) =>
      inquiry.id === inquiryId
        ? { ...inquiry, follow_up_date: data.follow_up_date }
        : inquiry
    )
  );

  alert("Follow-up date saved successfully!");
}
  async function handleLogout() {
    const { error } = await supabaseBrowser.auth.signOut();

    if (error) {
      setFeedback("Unable to sign out. Please try again.");
      return;
    }

    setInquiries([]);
    router.replace("/admin");
  }

  return (
    <main className="min-h-screen bg-[#F8F5ED] text-[#102B29]">
      <header className="bg-[#102B29] p-6 text-center">
        <h1 className="text-2xl font-bold text-[#D6B77C]">
          ShalomBayit HomeMatch AI
        </h1>

        <p className="mt-2 text-white">
          Administration Dashboard
        </p>
      </header>

      <section className="mx-auto max-w-6xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            Customer Inquiries
          </h2>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-[#D6B77C] px-5 py-2 font-bold"
          >
            Logout
          </button>
        </div>

        {feedback && (
          <p className="mb-4 text-red-600">
            {feedback}
          </p>
        )}
<div className="mb-4">
  <input
    type="text"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    placeholder="Search customer or property..."
    className="w-full rounded-lg border bg-white p-3"
  />
</div>
<div className="mb-4">
  <label className="mr-3 font-semibold">
    Filter by Status:
  </label>

  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="rounded-lg border bg-white p-2"
  >
    <option value="All">All Inquiries</option>
    <option value="New">New</option>
    <option value="Contacted">Contacted</option>
    <option value="Follow-up">Follow-up</option>
    <option value="Closed">Closed</option>
  </select>
<label className="ml-4 mr-3 font-semibold">
  Filter by Country:
</label>

<select
  value={countryFilter}
  onChange={(e) => setCountryFilter(e.target.value)}
  className="rounded-lg border bg-white p-2"
>
  <option value="All">All Countries</option>
  <option value="Philippines">Philippines</option>
  <option value="Israel">Israel</option>
</select>
<button
  type="button"
  onClick={() => {
    setSearchQuery("");
    setStatusFilter("All");
    setCountryFilter("All");
  }}
  className="ml-4 rounded-lg bg-[#D6B77C] px-4 py-2 font-semibold text-[#102B29]"
>
  Reset Filters
</button>
</div>
    <div
  className="stats-grid"
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
    gap: "10px",
    width: "100%",
    marginBottom: "24px",
    clear: "both",
  }}
>

  {[
    { label: "Total Inquiries", count: filteredInquiries.length },
{ label: "New", count: filteredInquiries.filter(i => i.status === "New").length },
{ label: "Contacted", count: filteredInquiries.filter(i => i.status === "Contacted").length },
{ label: "Follow-up", count: filteredInquiries.filter(i => i.status === "Follow-up").length },
{ label: "Closed", count: filteredInquiries.filter(i => i.status === "Closed").length },
  ].map((item, index) => (
    <div
      key={item.label}
      style={{ gridColumn: index + 1, gridRow: 1 }}
      className="rounded-xl bg-white p-6 text-center shadow"
    >
      <p className="text-sm font-semibold">{item.label}</p>
      <h3 className="mt-2 text-3xl font-bold text-[#102B29]">
        {item.count}
      </h3>
    </div>
  ))}
</div>
        {!feedback && inquiries.length === 0 && (
          <p>No inquiries available to this account.</p>
        )}

        <div className="grid gap-4">
          {filteredInquiries.map((inquiry) => (
            <div
              key={inquiry.id}
              className="rounded-xl bg-white p-6 shadow"
            >
              <h3 className="mb-3 text-xl font-bold">
                {inquiry.full_name}
              </h3>

              <p><strong>Email:</strong> {inquiry.email}</p>
              <p><strong>Phone:</strong> {inquiry.phone}</p>
              <p><strong>Country:</strong> {inquiry.country}</p>
              <p><strong>Property:</strong> {inquiry.property_name}</p>
              <p><strong>Message:</strong> {inquiry.message}</p>
              <form
  className="mt-4"
  onSubmit={(e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    saveNotes(inquiry.id, String(formData.get("notes") ?? ""));
  }}
>
  <label className="block mb-2 font-bold">
    Agent Notes:
  </label>

  <textarea
    name="notes"
    defaultValue={inquiry.agent_notes ?? ""}
    placeholder="Add private customer notes..."
    rows={4}
    className="w-full rounded-lg border p-3"
  />

  <button
    type="submit"
    className="mt-2 rounded-lg bg-[#D6B77C] px-4 py-2 font-bold"
  >
    Save Notes
  </button>
</form>
<div className="mt-4">
  <label className="mb-2 block font-bold">
    Follow-up Date:
  </label>

  <input
    type="date"
    value={inquiry.follow_up_date || ""}
    onChange={(e) =>
      saveFollowUpDate(inquiry.id, e.target.value)
    }
    className="rounded-lg border bg-white p-2"
  />
</div>
              <div className="mt-4">
  <label className="mr-3 font-bold">
    Status:
  </label>

  <select
    value={inquiry.status || "New"}
    onChange={(e) =>
      updateStatus(inquiry.id, e.target.value)
    }
    className="rounded-lg border p-2"
  >
    <option value="New">New</option>
    <option value="Contacted">Contacted</option>
    <option value="Follow-up">Follow-up</option>
    <option value="Closed">Closed</option>
  </select>
</div>
              <p><strong>Date Submitted:</strong>{" "}
  {inquiry.created_at
    ? new Date(inquiry.created_at).toLocaleString()
    : "Not available"}
</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
