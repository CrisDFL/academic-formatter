import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get('code');

    // Validamos el parámetro 'next' para evitar redirecciones maliciosas. Si no es válido, redirigimos al login.
    let next = searchParams.get('next') ?? '/dashboard';
    if (!next.startsWith('/') || next.startsWith('//')) {
        next = '/login';
    }

    // Si se proporciona un código de autenticación, intentamos intercambiarlo por una sesión de usuario en Supabase.
    if (code) {
        const supabase = await createSupabaseServerClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if(!error) {
            return NextResponse.redirect(`${origin}${next}`, 302);
        }
        return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`, 302);
    }
    return NextResponse.redirect(`${origin}/login?error=No_auth_code_provided`, 302);
}