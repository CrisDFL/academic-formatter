"use client";

import AnimatedCard from "@/components/animated-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Login() {

    const [ email, setEmail ] = useState("");
    const [ password, setPassword ] = useState("");
    const [ errorMessage, setErrorMessage ] = useState("");

    const router = useRouter();

    // Función para manejar el evento de envío del formulario de inicio de sesión y constrastar los datos con supabase.
    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        // Evita que el formulario recargue la página al enviarse.
        e.preventDefault();
        
        // Creamos una instancia del cliente de Supabase.
        const supabase = createSupabaseClient();

        // Intentamos iniciar sesión con el correo y la contraseña de los estados.
        const { error } = await supabase.auth.signInWithPassword({ email, password });

        // Si Supabase devuelve un error, lo mostramos.
        if (error) {
            console.error("Error al iniciar sesión:", error);
            setErrorMessage("Error al iniciar sesión: " + error.message);

        } else {
            console.log("Inicio de sesión exitoso");
            router.push("/dashboard"); // Redirige al usuario a la página de dashboard después de iniciar sesión exitosamente
            router.refresh(); // Refresca la página para actualizar el estado de autenticación y reflejar los cambios en la interfaz de usuario
        }
    }

    return (
        <AnimatedCard>
            <div className="flex flex-col items-center justify-center min-h-screen py-2">
                <h1 className="text-4xl font-bold mb-4">Login</h1>
                <form className="flex flex-col w-full max-w-sm gap-3" onSubmit={handleLogin}>
                    <Input placeholder="Ingresa tu correo electronico" type="email" required value={email} onChange={e => setEmail(e.target.value)}/>
                    <Input placeholder="Ingresa tu contraseña" type="password" required value={password} onChange={e => setPassword(e.target.value)}/>
                    <Button type="submit" className="mt-4">Iniciar Sesión</Button>
                    {
                        errorMessage && <p className="text-red-500 mt-2">{errorMessage}</p> // && operador lógico que permite renderizar el mensaje de error solo si existe un mensaje de error
                    }
                </form>
            </div>
        </AnimatedCard>
    );
}