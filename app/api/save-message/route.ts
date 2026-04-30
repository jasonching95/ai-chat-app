import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
    const { role, content, user_id } = await req.json();

    const { error } = await supabase.from("messages").insert({
        role,
        content,
        user_id,
    });

    if (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json({ success: true });
}