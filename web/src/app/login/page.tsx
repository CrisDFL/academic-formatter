"use client";

import AnimatedCard from "@/components/animated-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function LoginContent () {

    const searchParams = useSearchParams();

    const [ email, setEmail ] = useState("");
    const [ password, setPassword ] = useState("");
    const [ errorMessage, setErrorMessage ] = useState(searchParams.get("error") ?? "");
    const [ loading, setLoading ] = useState(false);

    const router = useRouter();

//--------------------Función para manejar el evento de envío del formulario de inicio de sesión y constrastar los datos con supabase.
    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        // Evita que el formulario recargue la página al enviarse.
        e.preventDefault();
        // Creamos una instancia del cliente de Supabase.
        const supabase = createSupabaseClient();

        setLoading(true);
        // Intentamos iniciar sesión con el correo y la contraseña de los estados.
        const { error } = await supabase.auth.signInWithPassword({ email, password });


        // Si Supabase devuelve un error, lo mostramos.
        if (error) {
            console.error("Error al iniciar sesión:", error);
            setErrorMessage("Error al iniciar sesión: " + error.message);
            setLoading(false);
        } else {
            console.log("Inicio de sesión exitoso");
            router.push("/dashboard"); // Redirige al usuario a la página de dashboard después de iniciar sesión exitosamente
            router.refresh(); // Refresca la página para actualizar el estado de autenticación y reflejar los cambios en la interfaz de usuario
        }
    }

//--------------------Funcion general para manejar el inicio de sesión con OAuth (GitHub o Google) y redirigir al usuario a la página de callback de autenticación.
    const handleOAuthLogin = async (provider: 'github' | 'google') => {
        const supabase = createSupabaseClient();
        setLoading(true);
        const { error } =  await supabase.auth.signInWithOAuth({
            provider,
            options: { redirectTo: `${window.location.origin}/auth/callback` },
        });

        if (error) {
            setLoading(false);
            console.error(`Error al iniciar sesión con ${provider}:`, error);
            setErrorMessage(`Error al iniciar sesión con ${provider}: ` + error.message);
        }
    }

    return (
        <AnimatedCard>
            <div className="flex flex-col items-center justify-center min-h-screen py-2">
                <h1 className="text-4xl font-bold mb-4">Login</h1>
                <form className="flex flex-col w-full max-w-sm gap-3" onSubmit={handleLogin}>
                    <Input placeholder="Ingresa tu correo electronico" type="email" required value={email} onChange={e => setEmail(e.target.value)}/>
                    <Input placeholder="Ingresa tu contraseña" type="password" required value={password} onChange={e => setPassword(e.target.value)}/>
                    <Button type="submit" className="mt-4" disabled={loading}>
                        {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
                    </Button>
                </form>
                {/* Contenedor independiente para OAuth */}
                <div className="flex flex-col w-full max-w-sm gap-3 mt-4">
                    <div className="relative flex py-2 items-center">
                        <div className="grow border-t border-gray-300"></div>
                        <span className="shrink mx-4 text-gray-400 text-sm">O</span>
                        <div className="grow border-t border-gray-300"></div>
                    </div>

                    <Button type="button" variant="outline" onClick={() => handleOAuthLogin("github")} disabled={loading}>
                        Iniciar Sesión con GitHub
                    </Button>
                    <Button type="button" variant="outline" onClick={() => handleOAuthLogin("google")} disabled={loading}>
                        Iniciar Sesión con Google
                    </Button>

                    {errorMessage && <p className="text-red-500 text-sm mt-2">{errorMessage}</p>}
                </div>
            </div>
        </AnimatedCard>
    );
}

export default function Login() {
    return (
        // Suspense es un componente de React que permite manejar la carga de componentes asíncronos, mostrando un fallback mientras se carga el contenido principal.
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Cargando...</div>}>
            <LoginContent />
        </Suspense>
    );
}
