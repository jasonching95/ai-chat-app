"use client";

import { useState } from "react";
import { useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

type Message = {
    role: "user" | "ai";
    text: string;
};

export default function Chat() {
    const [messages, setMessages] = useState<Message[]>([
        { role: "ai", text: "Hello 👋 I'm your AI assistant." },
    ]);

    const [input, setInput] = useState("");
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const getUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUser(data.user);
        };

        getUser();
    }, []);

    useEffect(() => {
        const loadMessages = async () => {
            const res = await fetch("/api/get-messages");
            const data = await res.json();

            if (data.messages) {
                setMessages(
                    data.messages.map((msg: any) => ({
                        role: msg.role,
                        text: msg.content,
                    }))
                );
            }
        };

        loadMessages();
    }, []);

    // 👉 This will handle sending messages
    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMessage = input;

        // 1. UI update (user)
        setMessages((prev) => [
            ...prev,
            { role: "user", text: userMessage },
        ]);

        setInput("");

        // 2. SAVE USER MESSAGE TO DB
        await fetch("/api/save-message", {
            method: "POST",
            body: JSON.stringify({
                role: "user",
                content: userMessage,
                user_id: user?.id,
            }),
        });

        // 3. AI placeholder
        setMessages((prev) => [
            ...prev,
            { role: "ai", text: "" },
        ]);

        const res = await fetch("/api/chat", {
            method: "POST",
            body: JSON.stringify({ message: userMessage }),
        });

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();

        let aiText = "";

        while (true) {
            const { value, done } = await reader!.read();
            if (done) break;

            aiText += decoder.decode(value);

            setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                    role: "ai",
                    text: aiText,
                };
                return updated;
            });
        }

        // 4. SAVE AI RESPONSE TO DB
        await fetch("/api/save-message", {
            method: "POST",
            body: JSON.stringify({
                role: "ai",
                content: aiText,
                user_id: user?.id,
            }),
        });
    };

    return (
        <div className="flex flex-col h-screen max-w-2xl mx-auto p-4">

            {/* CHAT MESSAGES AREA */}
            <div className="flex-1 overflow-y-auto border rounded p-4 bg-slate-900 space-y-3">

                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`p-2 rounded w-fit max-w-[80%] ${msg.role === "user"
                            ? "bg-blue-600 ml-auto"
                            : "bg-gray-700"
                            }`}
                    >
                        {msg.text}
                    </div>
                ))}

            </div>

            {/* INPUT AREA */}
            <div className="flex gap-2 mt-3">

                <input
                    className="flex-1 p-2 rounded text-black"
                    placeholder="Type your message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />

                <button
                    onClick={sendMessage}
                    className="bg-green-500 px-4 py-2 rounded"
                >
                    Send
                </button>

            </div>
        </div>
    );
}