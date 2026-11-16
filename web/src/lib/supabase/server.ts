// cliente de supabase para el lado del servidor (backend de Next.js), que se utiliza para interactuar con la base de datos y la autenticación de supabase desde el servidor
// es un codigo de fabrica

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSupabaseServerClient() {
    const cookieStore = await cookies();

    return createServerClient(
        // configuracion de la url y la llave anonima de supabase, que se encuentran en el archivo .env.local
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            // configuracion de las cookies para que supabase pueda manejar la autenticacion del usuario en el servidor
            cookies: {
                //lee las cookies del navegador y las envia al servidor para que supabase pueda autenticar al usuario
                getAll() {
                    return cookieStore.getAll();
                },
                //guarda las cookies en el navegador para que supabase pueda mantener la sesion del usuario
                setAll(cookiesToSet){
                    try {
                        cookiesToSet.forEach(({name, value, options}) =>
                            cookieStore.set(name, value, options),
                        );
                    } catch (error) {
                        console.error("Error al establecer cookies:", error);
                    }
                },
            },
        },
    );

}