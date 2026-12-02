import LogoutButton from "@/components/logout-button";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Dashboard() {

    const supabase = await createSupabaseServerClient();

    // obtenemos el usuario autenticado desde supabase, que estaba guardado en las cookies del navegador
    // data: {user} es una desestructuración de la respuesta de supabase, que contiene la información del usuario autenticado
    const { data: {user} } = await supabase.auth.getUser();

    // si no hay usuario autenticado, redirigimos al login
    // protege la ruta del dashboard, evitando que usuarios no autenticados puedan acceder a ella - unico seguro por ahora
    if (!user) {
        redirect("/login");
    }

//--------------------------CONEXION CON LA API (BACKEND NESTJS)------------------------------------------------------------------------------
    // obtenemos la sesión del usuario autenticado desde supabase (JWT), que estaba guardada en las cookies del navegador
    const { data: {session} } = await supabase.auth.getSession();

    // hacemos una petición a la ruta protegida /auth/me de nuestra API, pasando el JWT del usuario autenticado en la cabecera Authorization
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
        headers: {
            "Authorization": `Bearer ${session?.access_token}`
        },
        cache: "no-store"
    });

    if (!res.ok) {
        throw new Error("Error al obtener la información del usuario autenticado");
    }

    // obtenemos la respuesta de la API, que contiene la información del usuario autenticado
    const data = await res.json();
//------------------------------------------------------------------------------------------------------------

    return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2">
            <h1 className="text-4xl font-bold">Dashboard</h1>
            <p className="mt-4 text-lg">Bienvenido, {user.email}</p>
            <p className="mt-2 text-md">Tu ID de usuario es: {data.id}</p>
            <LogoutButton />
        </div>
    )

}