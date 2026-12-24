"use client";

import { useEffect, useState } from "react";
import { readSheet } from "read-excel-file/browser";
import Papa from "papaparse";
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
  assigned_to: string | null;
  agent_notes: string | null;
  follow_up_date: string | null;
  created_at: string | null;
};
type Property = {
  id: string;
  name: string;
  image: string | null;
  developer: string | null;
  country: string;
  location: string | null;
  type: string | null;
  status: string | null;
  description: string | null;
  created_by: string | null;
  created_at: string | null;
};

export default function AdminDashboard(){
  const router = useRouter();

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null);
  const [agents, setAgents] = useState<
  { id: string; email: string }[]
>([]);
  const [properties, setProperties] = useState<Property[]>([]);
const [propertyLoading, setPropertyLoading] = useState(false);
const [propertyFeedback, setPropertyFeedback] = useState("");

  //PROPERTY LISTING UPLOAD
const [listingFiles, setListingFiles] = useState<File[]>([]);
const [uploadingListings, setUploadingListings] = useState(false);
const [uploadFeedback, setUploadFeedback] = useState("");
const [uploadError, setUploadError] = useState("");
const [previewRows, setPreviewRows] = useState<unknown[][]>([]);
//PROPERTY IMPORT FORM
const [propertyName, setPropertyName] = useState("");
const [propertyDeveloper, setPropertyDeveloper] = useState("");
const [propertyCountry, setPropertyCountry] = useState("Philippines");
const [propertyLocation, setPropertyLocation] = useState("");
const [propertyType, setPropertyType] = useState("Condominium");
const [propertyAvailability, setPropertyAvailability] = useState("Pre-Selling");
const [propertyDescription, setPropertyDescription] = useState("");
const [propertyImage, setPropertyImage] = useState<File | null>(null);
const [savingProperty, setSavingProperty] = useState(false);

//SAVE PROPERTY TO SUPABASE
async function saveProperty() {
  if (!propertyName.trim()) {
    setUploadError("Please enter the property name.");
    return;
  }

  if (!propertyCountry) {
    setUploadError("Please select a country.");
    return;
  }

  if (propertyImage) {
    if (!propertyImage.type.startsWith("image/")) {
      setUploadError("Please select a valid image file.");
      return;
    }

    if (propertyImage.size > 5 * 1024 * 1024) {
      setUploadError("Image must be smaller than 5 MB.");
      return;
    }
  }

  setSavingProperty(true);
  setUploadError("");
  setUploadFeedback("");

  try {
    const {
      data: { user },
      error: authError,
    } = await supabaseBrowser.auth.getUser();

    if (authError || !user) {
      throw new Error("Please log in again.");
    }

    // Verify admin or agent role
    const { data: roleData, error: roleError } =
      await supabaseBrowser
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .single();

    if (
      roleError ||
      !roleData ||
      !["admin", "agent"].includes(roleData.role)
    ) {
      throw new Error(
        "Only admins and agents can submit properties."
      );
    }

    // Upload property image if selected
    let imageUrl: string | null = null;

    if (propertyImage) {
      const safeFileName = propertyImage.name.replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      );

      const storagePath =
        `${user.id}/${Date.now()}-${safeFileName}`;

      const { error: imageError } = await supabaseBrowser
        .storage
        .from("property-images")
        .upload(storagePath, propertyImage, {
          contentType: propertyImage.type,
          upsert: false,
        });

      if (imageError) {
        throw imageError;
      }

      const { data: publicUrlData } = supabaseBrowser
        .storage
        .from("property-images")
        .getPublicUrl(storagePath);

      imageUrl = publicUrlData.publicUrl;
    }

    // Save property in database
    const { error: insertError } = await supabaseBrowser
      .from("properties")
      .insert({
        name: propertyName.trim(),
        developer: propertyDeveloper.trim() || null,
        country: propertyCountry,
        location: propertyLocation.trim() || null,
        type: propertyType.trim() || null,
        availability_status: propertyAvailability,
        status:
          roleData.role === "admin"
            ? "Approved"
            : "Pending Approval",
        description: propertyDescription.trim() || null,
        image: imageUrl,
        created_by: user.id,
        approved_by: null,
      });

    if (insertError) {
      throw insertError;
    }

    setUploadFeedback(
      roleData.role === "admin"
        ? "Property saved successfully."
        : "Property saved successfully and is waiting for admin approval."
    );

    // Reset the form
    setPropertyName("");
    setPropertyDeveloper("");
    setPropertyCountry("Philippines");
    setPropertyLocation("");
    setPropertyType("Condominium");
    setPropertyAvailability("Pre-Selling");
    setPropertyDescription("");
    setPropertyImage(null);

//Reset uploaded property documents and previews
setListingFiles([]);
setPreviewRows([]);

const fileInput = document.getElementById(
  "listing-files"
) as HTMLInputElement | null;

if (fileInput) {
  fileInput.value = "";
}

  } catch (error: unknown) {
    console.error("Save property error details:", error);

    const details = error as {
      message?: string;
      code?: string;
      details?: string;
      hint?: string;
    };

    const errorMessage = [
      details.message,
      details.details,
      details.hint,
      details.code,
    ]
      .filter(Boolean)
      .join(" | ");

    setUploadError(
      errorMessage ||
      "Unable to save property. Check the browser console."
    );
  } finally {
    setSavingProperty(false);
  }
}


// AI SALES ASSISTANT STATES
const [salesQuestion, setSalesQuestion] = useState("");
  const [salesAnswer, setSalesAnswer] = useState("");
  const [salesLoading, setSalesLoading] = useState(false);
  const [salesError, setSalesError] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("All");

  const [notesDraft, setNotesDraft] = useState<
    Record<string, string>
  >({});

  // FILTER INQUIRIES
  const filteredInquiries = inquiries.filter((inquiry) => {
    const matchesStatus =
      statusFilter === "All" ||
      (inquiry.status || "New") === statusFilter;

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
//Excel File Preview
async function previewExcelFile(file: File) {
  try {
    const rows = await readSheet(file);
    const formattedRows = rows as unknown[][];

    setPreviewRows(formattedRows);
    autoFillPropertyForm(formattedRows);

    setUploadError("");
    setUploadFeedback(
      "Excel file read successfully. Review the data before uploading."
    );
  } catch (error) {
    console.error("Excel preview error:", error);
    setUploadError("Unable to read this Excel file.");
    setPreviewRows([]);
  }
}

//CSV FILE PREVIEW
function previewCSVFile(file: File) {
  Papa.parse(file, {
    skipEmptyLines: true,
    complete: (results) => {
      const rows = results.data as unknown[][];

      setPreviewRows(rows);
      autoFillPropertyForm(rows);

      setUploadError("");
      setUploadFeedback(
        "CSV file read successfully. Review the data before uploading."
      );
    },
    error: (error) => {
      console.error("CSV preview error:", error);
      setUploadError("Unable to read CSV file: " + error.message);
      setPreviewRows([]);
    },
  });
}
  //TXT FILE PREVIEW
  async function previewTXTFile(file: File) {
  try {
    const text = await file.text();

    const rows = text
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .filter((line) => line.trim() !== "")
      .map((line) => {
        const separator = Math.max(
          line.indexOf(":"),
          line.indexOf("：")
        );

        if (separator === -1) return [];

        return [
          line.slice(0, separator).trim(),
          line.slice(separator + 1).trim(),
        ];
      })
      .filter(
        (row) =>
          row.length === 2 &&
          row[0] !== "" &&
          row[1] !== ""
      );

    if (rows.length === 0) {
      throw new Error("No property data found in TXT file.");
    }

    console.log("TXT extracted rows:", rows);

setPreviewRows(rows);
autoFillPropertyForm(rows);

    setUploadError("");
    setUploadFeedback(
      "TXT file read successfully. Review the data before uploading."
    );
  } catch (error) {
    console.error("TXT preview error:", error);
    setUploadError(
      error instanceof Error
        ? error.message
        : "Unable to read this TXT file."
    );
    setPreviewRows([]);
  }
}
//PDF FILE PREVIEW
async function previewPDFFile(file: File) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/preview-pdf", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Unable to read PDF.");
  }
    const rows = result.text
      .split(/\r?\n/)
      .filter((line: string) => line.trim() !== "")
      .map((line: string) => [line]);

    setPreviewRows(rows);
const getValue = (label: string) => {
  const pattern = new RegExp(
    `${label}\\s*:\\s*([\\s\\S]*?)(?=\\s*(?:Property Name|Developer|Country|Location|Property Type|Listing Status|Description)\\s*:|$)`,
    "i"
  );

  return result.text.match(pattern)?.[1]?.trim() || "";
};

const name = getValue("Property Name");
const developer = getValue("Developer");
const country = getValue("Country");
const location = getValue("Location");
const type = getValue("Property Type");
const status = getValue("Listing Status");
const description = getValue("Description");

if (name) setPropertyName(name);
if (developer) setPropertyDeveloper(developer);
if (country === "Philippines" || country === "Israel") {
  setPropertyCountry(country);
}
if (location) setPropertyLocation(location);
if (type) setPropertyType(type);

if (
  status === "Pre-Selling" ||
  status === "Ready for Occupancy"
) {
  setPropertyAvailability(status);
}

if (description) setPropertyDescription(description);
    setUploadError("");
    setUploadFeedback(
      "PDF file read successfully. Review the extracted text before uploading."
    );
  } catch (error) {
    console.error("PDF preview error:", error);
    setUploadError("Unable to read PDF file.");
    setPreviewRows([]);
  }
}

function autoFillPropertyForm(rows: unknown[][]) {
  const values: Record<string, string> = {};

  const normalize = (text: string) =>
    text.trim().toLowerCase().replace(/[^a-z0-9]/g, "");

  // Format 1: Table with column headings and one property row
  const isTableFormat =
  rows.length >= 2 &&
  ["propertyname", "developer", "country"].every(
    (header) =>
      rows[0].some(
        (cell) => normalize(String(cell ?? "")) === header
      )
  );

if (isTableFormat) {
    const headers = rows[0];
    const property = rows[1];

    headers.forEach((header, index) => {
      const key = normalize(String(header ?? ""));
      const value = String(property[index] ?? "").trim();

      if (key && value) {
        values[key] = value;
      }
    });
  } else {
    // Format 2: Two-column label/value data
    rows.forEach((row) => {
      const label = String(row[0] ?? "").trim();
      const value = String(row[1] ?? "").trim();

      if (label && value) {
        values[normalize(label)] = value;
      }
    });
  }

  const getValue = (...labels: string[]) => {
    for (const label of labels) {
      const value = values[normalize(label)];
      if (value) return value;
    }
    return "";
  };

  const name = getValue("Property Name");
  const developer = getValue("Developer");
  const country = getValue("Country");
  const location = getValue("Location");
  const type = getValue("Property Type");
  const status = getValue("Availability Status", "Listing Status");
  const description = getValue("Description");

  if (name) setPropertyName(name);
  if (developer) setPropertyDeveloper(developer);

  if (country === "Philippines" || country === "Israel") {
    setPropertyCountry(country);
  }

  if (location) setPropertyLocation(location);
  if (type) setPropertyType(type);

  if (
    status === "Pre-Selling" ||
    status === "Ready for Occupancy"
  ) {
    setPropertyAvailability(status);
  }

  if (description) setPropertyDescription(description);
}
  // EXPORT INQUIRIES TO CSV
  const exportInquiriesToCSV = () => {
    const headers = [
      "Customer Name",
      "Email",
      "Phone",
      "Country",
      "Property",
      "Message",
      "Status",
      "Agent Notes",
      "Follow-up Date",
      "Inquiry Date",
    ];

    const escapeCSV = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = filteredInquiries.map((inquiry) => [
      inquiry.full_name,
      inquiry.email,
      inquiry.phone,
      inquiry.country,
      inquiry.property_name,
      inquiry.message,
      inquiry.status,
      inquiry.agent_notes,
      inquiry.follow_up_date,
      inquiry.created_at
        ? new Date(inquiry.created_at).toLocaleString("en-GB")
        : "",
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ShalomBayit-Inquiries.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // DOWNLOAD INQUIRIES AS PDF
  const downloadInquiriesPDF = () => {
    const escapeHTML = (value: unknown) =>
      String(value ?? "").replace(/[&<>"']/g, (char) => {
        const entities: Record<string, string> = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        };

        return entities[char];
      });

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setFeedback("Please allow pop-ups to download the PDF.");
      return;
    }
    const rows = filteredInquiries
      .map(
        (inquiry) => `
          <tr>
            <td>${escapeHTML(inquiry.full_name)}</td>
            <td>${escapeHTML(inquiry.email)}</td>
            <td>${escapeHTML(inquiry.phone)}</td>
            <td>${escapeHTML(inquiry.country)}</td>
            <td>${escapeHTML(inquiry.property_name)}</td>
            <td>${escapeHTML(inquiry.message)}</td>
            <td>${escapeHTML(inquiry.status)}</td>
            <td>${escapeHTML(inquiry.agent_notes)}</td>
            <td>${escapeHTML(inquiry.follow_up_date)}</td>
            <td>${escapeHTML(
              inquiry.created_at
                ? new Date(inquiry.created_at).toLocaleString("en-GB")
                : ""
            )}</td>
          </tr>
        `
      )
      .join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ShalomBayit Inquiries</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 25px;
              color: #102B29;
            }

            h1 {
              text-align: center;
              color: #102B29;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 10px;
            }

            th, td {
              border: 1px solid #ccc;
              padding: 7px;
              text-align: left;
              overflow-wrap: anywhere;
            }

            th {
              background: #102B29;
              color: white;
            }

            @media print {
              body { padding: 0; }
              tr { page-break-inside: avoid; }
            }
          </style>
        </head>

        <body>
          <h1>ShalomBayit HomeMatch AI</h1>
          <h2>Customer Inquiries</h2>

          <p>Total inquiries: ${filteredInquiries.length}</p>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Country</th>
                <th>Property</th>
                <th>Message</th>
                <th>Status</th>
                <th>Agent Notes</th>
                <th>Follow-up</th>
                <th>Submitted</th>
              </tr>
            </thead>

            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // LOAD INQUIRIES AND CHECK ADMIN LOGIN
  useEffect(() => {
    async function loadInquiries() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabaseBrowser.auth.getUser();

        if (authError || !user) {
          router.replace("/admin");
          return;
        }
        const { data: roleData, error: roleError } =
  await supabaseBrowser
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

if (roleError || !roleData) {
  setFeedback("Unable to verify your account role.");
  return;
}

setUserRole(roleData.role);
        const { data, error } = await supabaseBrowser
          .from("inquiries")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          setFeedback(
            "Unable to load inquiries: " + error.message
          );
          return;
        }

        setInquiries((data || []) as Inquiry[]);

        // LOAD AGENTS FOR ADMIN APPROVAL
        if (roleData.role === "admin") {
          const {
            data: { session },
          } = await supabaseBrowser.auth.getSession();

          if (session) {
            const response = await fetch("/api/admin/agents", {
              headers: {
                Authorization: `Bearer ${session.access_token}`,
              },
            });

            const responseText = await response.text();

            let result;

            try {
              result = JSON.parse(responseText);
            } catch {
              console.error("Agents API returned:", responseText);
setFeedback("Unable to load agents. The API returned an invalid response.");
              return;
            }

            if (!response.ok) {
              setFeedback(result.error || "Unable to load agents.");
            } else {
              setAgents(result.agents || []);
            }
          }
        }

        setPropertyLoading(true);

        const { data: propertyData, error: propertyError } =
          await supabaseBrowser
            .from("properties")
            .select("*")
            .order("created_at", { ascending: false });

        if (propertyError) {
          setPropertyFeedback(
            "Unable to load properties: " + propertyError.message
          );
        } else {
          setProperties((propertyData || []) as Property[]);
        }

        setPropertyLoading(false);
      } catch (error) {
        console.error("Loading inquiries failed:", error);
        setFeedback("Something went wrong while loading inquiries.");
      } finally {
        setLoading(false);
      }
    }

    loadInquiries();
  }, [router]);

  // UPDATE INQUIRY STATUS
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
// ASSIGN INQUIRY TO AGENT
async function assignInquiry(
  inquiryId: string,
  agentId: string
) {
  setFeedback("");

  const { data, error } = await supabaseBrowser
    .from("inquiries")
    .update({
      assigned_to: agentId || null,
    })
    .eq("id", inquiryId)
    .select("id, assigned_to")
    .single();

  if (error || !data) {
    console.error("Assign inquiry error:", error, data);

    setFeedback(
      "Unable to assign agent: " +
      (error?.message || "Unknown error")
    );
    return;
  }

  setInquiries((previous) =>
    previous.map((inquiry) =>
      inquiry.id === inquiryId
        ? {
            ...inquiry,
            assigned_to: data.assigned_to,
          }
        : inquiry
    )
  );

  setFeedback("Agent assignment saved successfully!");
}

//APPROVE OR REJECT PROPERTY
async function updatePropertyStatus(
  id: string,
  status: string
) {
  setPropertyFeedback("");

  const {
    data: { user },
  } = await supabaseBrowser.auth.getUser();

  if (!user) {
    setPropertyFeedback("Please log in again.");
    return;
  }

  const updateData =
    status === "Approved"
      ? { status, approved_by: user.id }
      : { status, approved_by: null };

  const { data, error } = await supabaseBrowser
    .from("properties")
    .update(updateData)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    setPropertyFeedback(
      "Unable to update property: " +
      (error?.message || "Unknown error")
    );
    return;
  }

  setProperties((previous) =>
    previous.map((property) =>
      property.id === id
        ? (data as Property)
        : property
    )
  );

  setPropertyFeedback(
    status === "Approved"
      ? "Property approved successfully!"
      : "Property rejected successfully."
  );
}
  // SAVE AGENT NOTES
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

  // SAVE FOLLOW-UP DATE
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
          ? {
              ...inquiry,
              follow_up_date: data.follow_up_date,
            }
          : inquiry
      )
    );

    alert("Follow-up date saved successfully!");
  }

  // AI SALES ASSISTANT
  async function askSalesAssistant() {
    if (!salesQuestion.trim()) {
      setSalesError("Please enter a question.");
      return;
    }

    setSalesLoading(true);
    setSalesError("");
    setSalesAnswer("");

    try {
      const {
        data: { session },
      } = await supabaseBrowser.auth.getSession();

      if (!session) {
        router.replace("/admin");
        return;
      }

      const response = await fetch("/api/sales-assistant", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: salesQuestion,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setSalesError(
          result.error || "Unable to get AI response."
        );
        return;
      }

      setSalesAnswer(result.answer);
    } catch (error) {
      console.error("Sales assistant error:", error);
      setSalesError("Something went wrong. Please try again.");
    } finally {
      setSalesLoading(false);
    }
  }

  // ADMIN LOGOUT
  async function handleLogout() {
    const { error } = await supabaseBrowser.auth.signOut();

    if (error) {
      setFeedback("Unable to sign out. Please try again.");
      return;
    }

    setInquiries([]);
    router.replace("/admin");
  }

  // KEEP YOUR EXISTING RETURN JSX BELOW

  return (
  <main className="min-h-screen bg-[#F8F5ED] text-[#102B29]">
    <header className="bg-[#102B29] p-6 text-center">
      <h1 className="text-2xl font-bold text-[#D6B77C]">
        ShalomBayit HomeMatch AI
      </h1>

      <p className="mt-2 text-white">
  {userRole === "admin"
    ? "Administration Dashboard"
    : userRole === "agent"
    ? "Agent's Dashboard"
    : "Dashboard"}
      </p>
    </header>

    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-3 px-4 pt-5 sm:flex sm:flex-wrap sm:justify-end sm:px-6 sm:pt-6">
  <button
    type="button"
    onClick={exportInquiriesToCSV}
    className="rounded-lg bg-[#D6B77C] px-5 py-3 font-bold text-[#102B29] shadow hover:opacity-90"
  >
    Export CSV
  </button>

  <button
    type="button"
    onClick={downloadInquiriesPDF}
   className="w-full rounded-lg bg-[#102B29] px-4 py-3 text-sm font-bold text-white shadow hover:opacity-90 sm:w-auto sm:px-5 sm:text-base"
  >
    Download PDF
  </button>

  <button
    type="button"
    onClick={handleLogout}
    className="w-full rounded-lg bg-[#D6B77C] px-4 py-3 text-sm font-bold text-[#102B29] shadow hover:opacity-90 sm:w-auto sm:px-5 sm:text-base"
  >
    Logout
  </button>
</div>

   <section className="mx-auto w-full min-w-0 max-w-7x1 overflow-x-hidden p-4 sm:p-6">
  {/* PROPERTY APPROVAL - ADMIN ONLY */}
{userRole === "admin" && (
  <div className="mb-8 rounded-2xl bg-white p-6 shadow-md">
    <h2 className="mb-4 text-2xl font-bold text-[#102B29]">
      Property Approval
    </h2>

    {propertyFeedback && (
      <p className="mb-4 text-sm text-[#102B29]">
        {propertyFeedback}
      </p>
    )}

    {propertyLoading ? (
      <p>Loading property submissions...</p>
    ) : properties.filter(
        (property) => property.status === "Pending Approval"
      ).length === 0 ? (
      <p className="text-gray-600">
        No properties are waiting for approval.
      </p>
    ) : (
      <div className="space-y-4">
        {properties
          .filter(
            (property) => property.status === "Pending Approval"
          )
          .map((property) => (
           <div
              key={property.id}
              className="rounded-xl border border-gray-200 p-5"
>
              {property.image && (
                <img
                  src={property.image}
                  alt={property.name}
                  className="mb-4 h-56 w-full rounded-lg object-cover"
    />
  )}

            <h3 className="text-lg font-bold">
              {property.name}
            </h3>

              <p>Developer: {property.developer || "Not provided"}</p>
              <p>Country: {property.country}</p>
              <p>Location: {property.location || "Not provided"}</p>
              <p>Type: {property.type || "Not provided"}</p>

              <p className="mt-2 text-gray-600">
                {property.description || "No description provided."}
              </p>

              <p className="mt-2 font-semibold text-orange-600">
                Status: Pending Approval
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    updatePropertyStatus(property.id, "Approved")
                  }
                  className="rounded-lg bg-[#102B29] px-5 py-2 font-bold text-white"
                >
                  Approve
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updatePropertyStatus(property.id, "Rejected")
                  }
                  className="rounded-lg bg-red-600 px-5 py-2 font-bold text-white"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
      </div>
    )}
  </div>
)}

      {/* Customer Inquiries Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          Customer Inquiries
        </h2>
      </div>

      {/* AI Sales Assistant */}
      <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
        <h2 className="mb-2 text-xl font-bold">
          AI Sales Assistant
        </h2>

        <p className="mb-4 text-sm text-gray-600">
          Ask Gemini for help understanding customer inquiries
          and preparing professional follow-up responses.
        </p>

        <textarea
          value={salesQuestion}
          onChange={(e) => setSalesQuestion(e.target.value)}
          placeholder="Example: Which customers need follow-up?"
          rows={3}
          className="w-full rounded-lg border border-gray-300 p-3"
        />

        <button
          type="button"
          onClick={askSalesAssistant}
          disabled={salesLoading}
          className="mt-3 rounded-lg bg-[#102B29] px-5 py-3 font-bold text-white disabled:opacity-50"
        >
          {salesLoading ? "Thinking..." : "Ask AI Assistant"}
        </button>

        {salesError && (
          <p className="mt-4 text-red-600">
            {salesError}
          </p>
        )}

        {salesAnswer && (
          <div className="mt-5 rounded-lg bg-[#F8F5ED] p-4">
            <h3 className="mb-2 font-bold">
              AI Assistant Response
            </h3>

            <p className="whitespace-pre-wrap">
              {salesAnswer}
            </p>
          </div>
        )}
      </div>

      {/* Feedback */}
      {feedback && (
        <p className="mb-4 text-red-600">
          {feedback}
        </p>
      )}

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search customer or property..."
          className="w-full rounded-lg border bg-white p-3"
        />
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">

        <label className="font-semibold">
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

        <label className="font-semibold">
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
          className="rounded-lg bg-[#D6B77C] px-4 py-2 font-semibold text-[#102B29]"
        >
          Reset Filters
        </button>
      </div>
{/* PROPERTY LISTING UPLOAD */}
<div className="mb-8 min-w-0 max-w-full rounded-2xl bg-white p-4 shadow sm:p-6">
  <h2 className="mb-2 text-xl font-bold text-[#102B29]">
    Upload Property Listings
  </h2>

  <p className="mb-4 text-sm text-gray-600">
    Select property documents, spreadsheets, and images.
    Listings will require review before publication.
  </p>

  <input
  id="listing-files"
  type="file"
  multiple
    accept=".xlsx,.csv,.txt,.pdf,.jpg,.jpeg,.png,.webp"
    onChange={async (e) => {
  const files = Array.from(e.target.files || []);

  setListingFiles(files);
  setPreviewRows([]);
  setUploadFeedback("");
  setUploadError("");

  const excelFile = files.find((file) =>
    file.name.toLowerCase().endsWith(".xlsx")
  );

  if (excelFile) {
    await previewExcelFile(excelFile);
  }
const csvFile = files.find((file) =>
  file.name.toLowerCase().endsWith(".csv")
);

if (csvFile) {
  previewCSVFile(csvFile);
}

const txtFile = files.find((file) =>
  file.name.toLowerCase().endsWith(".txt")
);

if (txtFile) {
  await previewTXTFile(txtFile);
}
const pdfFile = files.find((file) =>
  file.name.toLowerCase().endsWith(".pdf")
);

if (pdfFile) {
  await previewPDFFile(pdfFile);
}

}}
    className="block w-full min-w-0 max-w-full box-border rounded-lg border border-gray-300 p-2 text-sm sm:p-3 sm:text-base"
  />

  {listingFiles.length > 0 && (
    <div className="mt-4">
      <p className="mb-2 font-semibold">
        Selected files ({listingFiles.length})
      </p>

      <ul className="list-inside list-disc text-sm text-gray-600">
        {listingFiles.map((file, index) => (
          <li key={`${file.name}-${index}`}>
            {file.name}
          </li>
        ))}
  </ul>
{previewRows.length > 0 && (
  <div className="mt-6 overflow-x-auto">
    <h3 className="mb-3 font-bold text-[#102B29]">
      Property Data Preview
    </h3>
    <table className="w-full border-collapse text-sm"><tbody>{previewRows.map((row, rowIndex) => (<tr key={rowIndex}>{row.map((cell, cellIndex) => (<td key={cellIndex} className="border border-gray-300 p-2">{String(cell ?? "")}</td>))}</tr>))}</tbody></table>
  </div>
)}
{/* PROPERTY IMPORT FORM */}
<div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
  <h3 className="mb-4 text-lg font-bold text-[#102B29]">
    Save Property to Database
  </h3>

  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

    <div>
      <label className="mb-1 block font-semibold">
        Property Name *
      </label>
      <input
        type="text"
        value={propertyName}
        onChange={(e) => setPropertyName(e.target.value)}
        placeholder="e.g. The Valeron Tower"
        className="w-full rounded-lg border p-3"
      />
    </div>

    <div>
      <label className="mb-1 block font-semibold">
        Developer
      </label>
      <input
        type="text"
        value={propertyDeveloper}
        onChange={(e) => setPropertyDeveloper(e.target.value)}
        placeholder="e.g. DMCI Homes"
        className="w-full rounded-lg border p-3"
      />
    </div>

    <div>
      <label className="mb-1 block font-semibold">
        Country *
      </label>
      <select
        value={propertyCountry}
        onChange={(e) => setPropertyCountry(e.target.value)}
        className="w-full rounded-lg border p-3"
      >
        <option value="Philippines">Philippines</option>
        <option value="Israel">Israel</option>
      </select>
    </div>

    <div>
      <label className="mb-1 block font-semibold">
        Location
      </label>
      <input
        type="text"
        value={propertyLocation}
        onChange={(e) => setPropertyLocation(e.target.value)}
        placeholder="e.g. Pasig City"
        className="w-full rounded-lg border p-3"
      />
    </div>

    <div>
      <label className="mb-1 block font-semibold">
        Property Type
      </label>
      <input
        type="text"
        value={propertyType}
        onChange={(e) => setPropertyType(e.target.value)}
        placeholder="e.g. Condominium"
        className="w-full rounded-lg border p-3"
      />
    </div>
<div>
  <label className="mb-1 block font-semibold">
    Availability Status
  </label>

  <select
    value={propertyAvailability}
    onChange={(e) => setPropertyAvailability(e.target.value)}
    className="w-full rounded-lg border p-3"
  >
    <option value="Pre-Selling">Pre-Selling</option>
    <option value="Ready for Occupancy">Ready for Occupancy</option>
  </select>
</div>


    <div className="md:col-span-2">
      <label className="mb-1 block font-semibold">
        Description
      </label>
      <textarea
        value={propertyDescription}
        onChange={(e) => setPropertyDescription(e.target.value)}
        placeholder="Enter property details..."
        rows={5}
        className="w-full rounded-lg border p-3"
      />
    </div>
    <div className="md:col-span-2">
  <label className="mb-1 block font-semibold">
    Property Image
  </label>

  <input
    type="file"
    accept="image/*"
    onChange={(e) =>
      setPropertyImage(e.target.files?.[0] || null)
    }
    className="w-full rounded-lg border p-3"
  />

  <p className="mt-1 text-sm text-gray-500">
    Upload a property photo (maximum 5 MB).
  </p>
</div>
  {propertyImage && (
  <div className="mt-3">
    <p className="mb-2 text-sm font-semibold">
      Image Preview
    </p>

    <img
      src={URL.createObjectURL(propertyImage)}
      alt="Property preview"
      className="h-48 w-full rounded-lg object-cover"
    />
  </div>
)}
  </div>
{uploadError && (
  <p className="mt-3 rounded-lg bg-red-100 p-3 text-red-700">
    {uploadError}
  </p>
)}

{uploadFeedback && (
  <p className="mt-3 rounded-lg bg-green-100 p-3 text-green-800">
    {uploadFeedback}
  </p>
)}
  <button
    type="button"
    onClick={saveProperty}
    disabled={savingProperty}
    className="mt-5 rounded-lg bg-[#102B29] px-6 py-3 font-semibold text-white hover:bg-[#1b4541] disabled:opacity-50"
  >
    {savingProperty ? "Saving..." : "Save Property"}
  </button>
</div>

    
    </div>
  )}
</div>
      {/* Inquiry Statistics */}
      <div
        dir="ltr"
        style={{ direction: "rtl" }}
        className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6"
>
        {[
          
          {
            label: "New",
            count: filteredInquiries.filter(
              (i) => (i.status || "New") === "New"
            ).length,
          },
          {
            label: "Contacted",
            count: filteredInquiries.filter(
              (i) => i.status === "Contacted"
            ).length,
          },
          {
            label: "Follow-up",
            count: filteredInquiries.filter(
              (i) => i.status === "Follow-up"
            ).length,
          },
          {
            label: "Closed",
            count: filteredInquiries.filter(
              (i) => i.status === "Closed"
            ).length,
          },
{
            label: "Total Inquiries",
            count: filteredInquiries.length,
          },

        ].map((item) => (
          <div
            key={item.label}
            className="min-w-0 rounded-xl bg-white p-2 text-center shadow"
          >
            <p className="break-words text-xs font-semibold leading-tight sm:text-sm">
              {item.label}
            </p>

            <h3 className="mt-2 text-2xl font-bold text-[#102B29] sm:text-3xl">
              {item.count}
            </h3>
          </div>
        ))}
      </div> 


      {/* Loading and Empty States */}
      {loading && (
        <p className="py-6 text-center">
          Loading inquiries...
        </p>
      )}

      {!loading && inquiries.length === 0 && !feedback && (
        <p>No inquiries available to this account.</p>
      )}

      {!loading &&
        inquiries.length > 0 &&
        filteredInquiries.length === 0 && (
          <p>No inquiries match your filters.</p>
        )}

      {/* Customer Inquiry Cards */}
      <div className="grid gap-4">
        {!loading &&
          filteredInquiries.map((inquiry) => {
            const now = new Date();

            const today = `${now.getFullYear()}-${String(
              now.getMonth() + 1
            ).padStart(2, "0")}-${String(
              now.getDate()
            ).padStart(2, "0")}`;

            const isOverdue =
              !!inquiry.follow_up_date &&
              String(inquiry.follow_up_date).slice(0, 10) < today &&
              inquiry.status !== "Closed";

            return (
              <div
                key={inquiry.id}
                className="rounded-xl bg-white p-6 shadow"
              >
                <h3 className="mb-3 text-xl font-bold">
                  {inquiry.full_name}
                </h3>

                <p className="mb-3 text-sm text-gray-500">
                  Submitted:{" "}
                  {inquiry.created_at
                    ? new Date(
                        inquiry.created_at
                      ).toLocaleString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      })
                    : "Unknown"}
                </p>

                {isOverdue && (
                  <span className="mb-3 inline-block rounded-lg bg-red-100 px-3 py-1 text-sm font-bold text-red-700">
                    OVERDUE
                  </span>
                )}

                <p>
                  <strong>Email:</strong> {inquiry.email}
                </p>

                <p>
                  <strong>Phone:</strong> {inquiry.phone}
                </p>

                <p>
                  <strong>Country:</strong> {inquiry.country}
                </p>

                <p>
                  <strong>Property:</strong> {inquiry.property_name}
                </p>

                <p>
                  <strong>Message:</strong> {inquiry.message}
                </p>

                {/* Agent Notes */}
                <form
                  className="mt-4"
                  onSubmit={(e) => {
                    e.preventDefault();

                    const formData = new FormData(
                      e.currentTarget
                    );

                    saveNotes(
                      inquiry.id,
                      String(formData.get("notes") ?? "")
                    );
                  }}
                >
                  <label className="mb-2 block font-bold">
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

                {/* Follow-up Date, Status and Assign Agent */}
<div className="mt-4 flex flex-wrap items-end gap-3">

  {/* Follow-up Date */}
  <div className="flex-1 min-w-[150px]">
    <label className="mb-2 block text-sm font-bold">
      Follow-up Date:
    </label>
    <input
      type="date"
      value={
        inquiry.follow_up_date
          ? String(inquiry.follow_up_date).slice(0, 10)
          : ""
      }
      onChange={(e) =>
        saveFollowUpDate(inquiry.id, e.target.value)
      }
      className="w-full rounded-lg border bg-white p-2 text-sm"
    />
  </div>

  {/* Inquiry Status */}
  <div className="flex-1 min-w-[120px]">
    <label className="mb-2 block text-sm font-bold">
      Status:
    </label>
    <select
      value={inquiry.status || "New"}
      onChange={(e) =>
        updateStatus(inquiry.id, e.target.value)
      }
      className="w-full rounded-lg border bg-white p-2 text-sm"
    >
      <option value="New">New</option>
      <option value="Contacted">Contacted</option>
      <option value="Follow-up">Follow-up</option>
      <option value="Closed">Closed</option>
    </select>
  </div>

  {/* Assign Agent - Admin Only */}
  {userRole === "admin" && (
    <div className="flex-1 min-w-[150px]">
      <label className="mb-2 block text-sm font-bold">
        Assigned Agent:
      </label>
      <select
        value={inquiry.assigned_to || ""}
        onChange={(e) =>
          assignInquiry(inquiry.id, e.target.value)
        }
        className="w-full rounded-lg border bg-white p-2 text-sm"
      >
        <option value="">Unassigned</option>
        {agents.map((agent) => (
          <option key={agent.id} value={agent.id}>
            {agent.email}
          </option>
        ))}
      </select>
    </div>
  )}

</div>
              </div>
            );
          })}
      </div>
    </section>
  </main>
);
}