"use client";

import { useState, useEffect, useRef } from "react";
import { properties } from "../data/properties";
import ReactMarkdown from "react-markdown";
export default function PropertyChatbot({
  country,
}: {
  country: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const chatRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  if (chatRef.current) {
    chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }
}, [messages, isOpen]);
function searchProperties(query: string) {
  const words = query.toLowerCase().split(/\W+/);

  return properties.filter((property) => {
    const matchesCountry =
      property.country.toLowerCase() === country.toLowerCase();

    const matchesQuery = words.some(
      (word) =>
        word.length > 2 &&
        (
          property.name.toLowerCase().includes(word) ||
          property.location.toLowerCase().includes(word)
        )
    );

    return matchesCountry && matchesQuery;
  });
}
async function handleSend() {
  if (!question.trim()) return;

  const userQuestion = question.trim();

  setMessages((previous) => [
    ...previous,
    userQuestion,
  ]);

  setQuestion("");

  try {
    const response = await fetch("/api/chatbot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question: userQuestion,
        country: country,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error);
    }

    setMessages((previous) => [
      ...previous,
      data.answer,
    ]);

  } catch (error) {
    setMessages((previous) => [
      ...previous,
      "Sorry, I could not generate a response. Please try again.",
    ]);
  }
}
  return (
 <div className="fixed bottom-6 right-6 z-50">
{isOpen && (
  <div className="mb-3 w-80 max-w-[85vw] overflow-hidden rounded-xl border bg-[#F8F5ED] shadow-xl">

 <div
style={{
  display: "flex",
  position: "static",
  alignItems: "center",
  justifyContent: "space-between",
  backgroundColor: "#102b29",
  color: "white",
  padding: "12px",
}}
 >
<span className="font-bold">
  {country} AI Assistant
</span>

<button
  type="button"
  onClick={() => setIsOpen(false)}
  style={{ width: "auto", margin: 0 }}
>
  ✕
</button>
 </div>
 <div ref={chatRef} className="h-64 overflow-y-auto p-4">
<div className="rounded-lg bg-white p-3 text-left text-sm text-[#102B29]">
Welcome to ShalomBayit HomeMatch AI! How can I help you find a property in{" "}
   {country}?
</div>
{messages.map((message, index) => (
  <div
    key={index}
    className={
      index % 2 === 0
        ? "whitespace-pre-line mt-3 ml-auto max-w-[85%] rounded-lg bg-[#102B29] p-3 text-sm text-white text-left"
        : "whitespace-pre-line mt-3 mr-auto max-w-[90%] rounded-lg bg-white p-3 text-sm text-[#102B29] text-left"
    }
  >
    {index % 2 === 0 ? (
  message
) : (
  <ReactMarkdown>{message}</ReactMarkdown>
)}
{index % 2 !== 0 && (
  <a
    href={`/inquiry?country=${encodeURIComponent(country)}`}
    className="mt-3 block rounded-lg bg-[#D6B77C] p-2 text-center font-bold text-[#102B29]"
  >
    Contact Agent
  </a>
)}
  </div>
))}
 </div>

 <div
style={{
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 70px",
  gap: "8px",
  padding: "12px",
  borderTop: "1px solid #ddd",
  alignItems: "center",
}}
 >
<input
  type="text"
  value={question}
  onChange={(e) => setQuestion(e.target.value)}
  placeholder="Ask about properties..."
  className="rounded-lg border bg-white p-2 text-sm"
  style={{
 width: "100%",
 minWidth: 0,
 margin: 0,
 boxSizing: "border-box",
  }}
/>

<button
  type="button"
  disabled={!question.trim()}
  onClick={handleSend}
  className="rounded-lg bg-[#D6B77C] p-2 font-bold text-[#102B29]"
  style={{ width: "70px", margin: 0 }}
>
  Send
</button>
 </div>
  </div>
)}

<button
  type="button"
  onClick={() => setIsOpen(!isOpen)}
  className="rounded-full bg-[#102B29] px-6 py-4 font-bold text-white shadow-lg"
>
  {isOpen ? "Close Chat" : "🗨️ Ask AI"}
</button>
 </div>
  );
}