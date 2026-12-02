// Proxy o middleware: para proteger rutas privadas y manejar la autenticación de usuarios en la aplicación
// Refresca la sesión del usuario autenticado en cada petición, evitando que la sesión (JWT) caduque y el usuario tenga que volver a iniciar sesión
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        // lee las cookies del navegador y las envia al servidor para que supabase pueda autenticar al usuario
        getAll() {
          return request.cookies.getAll();
        },
        // guarda las cookies en el navegador para que supabase pueda mantener la sesion del usuario
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // obtenemos el usuario autenticado desde supabase, que estaba guardado en las cookies del navegador
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // si no hay usuario autenticado y el usuario intenta acceder a una ruta privada (dashboard), redirigimos al login
  if (!user && request.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return response;
}

// configuracion del proxy o middleware: para proteger rutas privadas y manejar la autenticación de usuarios en la aplicación
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};