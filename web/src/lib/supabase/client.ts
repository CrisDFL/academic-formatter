import { createBrowserClient } from "@supabase/ssr";

// cliente de supabase para el lado del cliente (frontend), que se utiliza para interactuar con la base de datos y la autenticación de supabase desde el navegador
export function createSupabaseClient() {
    return createBrowserClient(
        // configuracion de la url y la llave anonima de supabase, que se encuentran en el archivo .env.local
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, // el signo de exclamacion indica yo me hago responsable de los errores que puedan surgir si estas variables de entorno no estan definidas, ya que supabase necesita estas variables para funcionar correctamente
    );
}