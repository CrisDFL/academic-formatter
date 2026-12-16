"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { createSupabaseClient } from "@/lib/supabase/client";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";


export default function ContentInput() {

    const [ pastedText, setPastedText ] = useState("");
    const [ file, setFile ] = useState<File | null>(null);
    const [ result, setResult ] = useState<{ filename: string; content: string; format: 'text' | 'markdown' | 'html' } | null>(null);
    const [ error, setError ] = useState<string | null>(null);
    const [ loading, setLoading ] = useState(false);

    // Calcula la cantidad de palabras en el texto pegado, eliminando espacios al inicio y al final y dividiendo por espacios en blanco.
    const wordCount = pastedText.trim() === "" ? 0 : pastedText.trim().split(/\s+/).length;

    // Cantidad de letras en el texto pegado, eliminando espacios al inicio y al final.
    const letterCount = pastedText.trim().length;

//------------------Manejo del cargue de un archivo y peticion para NestJS--------------------
    const handleUpload = async () => {
        if(!file) {
            setError("Por favor, seleccione un archivo para subir.");
            return;
        }
        setLoading(true);
        setError("");

        const formData = new FormData();
        formData.append("file", file);

        const supabase = createSupabaseClient();
        const {data: {session}} = await supabase.auth.getSession();

            // peticion y conexion con la api de NestJS
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/ingestion/upload`, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${session?.access_token}` },
                    body: formData,
                });
                const data = await res.json();
                if(!res.ok){
                    setError(data.message);
                    setLoading(false);
                    return;
                }
                setResult(data);
            } catch (e) {
                setError(e instanceof Error ? e.message : "Error al procesar el archivo.");
            } finally {
                setLoading(false);
            }
    }

//------------------Manejo del texto plano pegado--------------
    const handlePastedText = () => {
        if (pastedText.trim() === "") {
            setError("Por favor, escribe o pega algún texto antes de continuar.");
            return;
        }

        setError(null);
        setResult({
            filename: "Texto pegado",
            content: pastedText.trim(),
            format: "text",
        });
    };

    return(
        <>
        <Tabs defaultValue="text" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="idea" className="w-full">Escribir idea</TabsTrigger>
                <TabsTrigger value="text" className="w-full">Pegar texto</TabsTrigger>
                <TabsTrigger value="file" className="w-full">Subir archivo</TabsTrigger>
            </TabsList>
            <TabsContent value="text" className="mt-2 w-full">
                <Textarea
                    className="w-full h-40 p-2 border rounded"
                    placeholder="Ingrese texto aquí..."
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                />
                <p className="mt-2 text-sm text-gray-500">Cantidad de palabras: {wordCount}</p>
                <p className="mt-1 text-sm text-gray-500">Cantidad de letras: {letterCount}</p>
                <Button type="button" variant="outline" onClick={() => handlePastedText()} disabled={loading}>Procesar</Button>
            </TabsContent>

            <TabsContent value="file" className="mt-2 w-full">
                <Input type="file" accept=".txt,.md,.docx,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)}/>
                <Button type="button" variant="outline" onClick={() => handleUpload()} disabled={loading}>Procesar</Button>
            </TabsContent>
        </Tabs>
        { error && <p className="text-red-500">{error}</p>}
        <div className="p-4 border rounded mt-4">
            <p className="text-xs text-gray-400 mb-1">Vista previa:</p>
            <h1>{result?.filename}</h1>
            <p>{result?.format}</p>
            <pre className="whitespace-pre-wrap text-sm">
                {result?.content}
            </pre>
        </div>
        </>
    )
}