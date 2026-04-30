"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function Login() {
  const [email, setEmail] = useState("");

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
    });

    if (error) alert(error.message);
    else alert("Check your email for login link!");
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-3">
      <h1 className="text-xl">Login</h1>

      <input
        className="p-2 text-black"
        placeholder="Enter email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <button
        onClick={signIn}
        className="bg-blue-500 px-4 py-2 rounded"
      >
        Send Login Link
      </button>
    </div>
  );
}