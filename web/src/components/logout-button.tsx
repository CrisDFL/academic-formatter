"use client";

import { createSupabaseClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./ui/button";


export default function LogoutButton() {
    const router = useRouter();
    const [ errorMessage, setErrorMessage ] = useState("");
    
    const handleLogout = async () => {
        const supabase = createSupabaseClient();
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error("Error al cerrar sesión:", error);
            setErrorMessage("Error al cerrar sesión: " + error.message);
        } else {
            router.push("/login"); // Redirige al usuario a la página de login después de cerrar sesión exitosamente
            router.refresh(); // Refresca la página para actualizar el estado de autenticación y reflejar los cambios en la interfaz de usuario
        }
    }

    return (
        <>
            <Button onClick={handleLogout}>Cerrar Sesión</Button>
            {errorMessage && <p className="text-red-500">{errorMessage}</p>}
        </>
    );
}