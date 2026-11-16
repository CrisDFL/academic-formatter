import LogoutButton from "@/components/logout-button";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Dashboard() {

    const supabase = await createSupabaseServerClient();

    // obtenemos el usuario autenticado desde supabase, que estaba guardado en las cookies del navegador
    // data: {user} es una desestructuración de la respuesta de supabase, que contiene la información del usuario autenticado
    const { data: {user} } = await supabase.auth.getUser();

    // si no hay usuario autenticado, redirigimos al login
    // protege la ruta del dashboard, evitando que usuarios no autenticados puedan acceder a ella
    if (!user) {
        redirect("/login");
    }



    return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2">
            <h1 className="text-4xl font-bold">Dashboard</h1>
            <p className="mt-4 text-lg">Bienvenido, {user.email}</p>
            <LogoutButton />
        </div>
    )

}