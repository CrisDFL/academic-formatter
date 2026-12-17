/**
 * src/lib/apiFetch.ts
 * Wrapper (envoltorio) centralizado alrededor de fetch para comunicarse con el backend en NestJS.
 * Su propósito es evitar repetir la URL base, la obtención de la sesión de Supabase y la inyección
 * automática de cabeceras (Authorization y Content-Type) en cada petición del frontend.
 */
import { createSupabaseClient } from "./supabase/client";

// options es un OBJETO tipado con RequestInit (las opciones nativas de fetch: method, body, etc.).
// El '= {}' le da un objeto vacío por defecto para que este parámetro sea opcional (ej. en peticiones GET).
export async function ApiFetch(endpoit: string, options: RequestInit = {})  {
    const supabase = createSupabaseClient();
    const {data: {session}} = await supabase.auth.getSession();

    // 'Headers' es una clase nativa de JS para manipular cabeceras HTTP de forma segura (con .set(), .has(), etc.).
    // Si desde el componente llegaron cabeceras extra en options.headers, las copia aquí; si no, inicia vacío.
    const headers = new Headers(options.headers);

    // Si hay una sesión activa, incrustamos el token JWT en la cabecera Authorization.
    if(session?.access_token){
        headers.set('Authorization', `Bearer ${session?.access_token}`);
    };

    // 'instanceof' verifica si el body fue creado a partir de la clase FormData (envío de archivos).
    // Con '!' negamos la condición: "Si el body NO es FormData (es JSON) y no trae Content-Type, agrégalo".
    if(!(options.body instanceof FormData) && !headers.has("Content-Type")){
        headers.set("Content-Type", "application/json");
    };

    // Spread operator (...): desempaqueta todas las propiedades de options (method, body, etc.) dentro de este objeto.
    return fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoit}`, {
        ...options,
        headers,
    });
}