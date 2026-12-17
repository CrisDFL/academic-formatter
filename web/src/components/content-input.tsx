"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { createSupabaseClient } from "@/lib/supabase/client";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { ApiFetch } from "@/lib/apiFetch";

interface ExtractedData {
    filename: string;
    content: string;
    format: 'text' | 'markdown' | 'html';
}

export default function ContentInput() {

    const [ pastedText, setPastedText ] = useState("");
    const [ file, setFile ] = useState<File | null>(null);
    const [ result, setResult ] = useState<ExtractedData | null>(null);
    const [ error, setError ] = useState<string | null>(null);
    const [ loading, setLoading ] = useState(false);
    const [ typeText, setTypeText ] = useState<'idea' | 'text' | 'file'>('text');

    // Calcula la cantidad de palabras en el texto pegado, eliminando espacios al inicio y al final y dividiendo por espacios en blanco.
    const wordCount = pastedText.trim() === "" ? 0 : pastedText.trim().split(/\s+/).length;

    // Cantidad de letras en el texto pegado, eliminando espacios al inicio y al final.
    const letterCount = pastedText.trim().length;

//------------------------ FUNCION PARA GUARDAR EL DOCUMENTO EN LA BASE DE DATOS------------- 
    // 1. Recibe 'data' directamente como argumento (no lee el estado 'result')
    const saveDocumentToDB = async (data: ExtractedData) => {

        // Uso del wrapper ApiFetch para refactorizar el fetch y evitar codigo repetitivo
        const docRes = await ApiFetch('/documents', {
            method: "POST",
            body: JSON.stringify({
                title: data.filename,
                contentRaw: data.content,
                contentFormat: data.format
            }),
        });

        const docData = await docRes.json();

        if (!docRes.ok) {
            const errorMsg = Array.isArray(docData.message)
                ? docData.message.join(", ")
                : docData.message;
            throw new Error(errorMsg || "Error al guardar el documento.");
        }
    };

//------------------------FUNCION PARA IDENTIFICAR QUE PROCESO ES EL QUE SE SOLICITO---------------------
    // 2. Función única conectada a la pestaña activa
    const handleProcess = async () => {
        setError(null);
        setLoading(true);

        try {
            let processedData: ExtractedData;

            // Si es texto pegado
            if (typeText === 'text') {
                if (pastedText.trim() === "") {
                    setError("Por favor, escribe o pega algún texto antes de continuar.");
                    return;
                }

                processedData = {
                    filename: "Texto pegado",
                    content: pastedText.trim(),
                    format: "text",
                };

            // Si es un archivo (Request a la API)
            } else if (typeText === 'file') {
                if (!file) {
                    setError("Por favor, seleccione un archivo para subir.");
                    return;
                }

                const formData = new FormData();
                formData.append("file", file);

                const uploadRes = await ApiFetch(`/ingestion/upload`, {
                    method: "POST",
                    body: formData,
                });

                const extractedData = await uploadRes.json();
                if (!uploadRes.ok) {
                    throw new Error(extractedData.message || "Error al extraer el archivo.");
                }

                processedData = extractedData;

            } else {
                // Aquí irá el caso 'idea' más adelante
                return;
            }

            // Guardamos en BD usando el objeto fresco y esperamos con await
            await saveDocumentToDB(processedData);

            // Actualizamos la vista previa en pantalla
            setResult(processedData);

        } catch (e) {
            setError(e instanceof Error ? e.message : "Error al procesar el contenido.");
        } finally {
            setLoading(false);
        }
    };

    return(
        <>
            <Tabs
                value={typeText}
                onValueChange={(val) => {
                    setTypeText(val as 'idea' | 'text' | 'file');
                    setError(null);
                }}
                className="w-full"
            >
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
                </TabsContent>

                <TabsContent value="file" className="mt-2 w-full">
                    <Input
                        type="file"
                        accept=".txt,.md,.docx,.pdf"
                        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                </TabsContent>
            </Tabs>

            <Button
                type="button"
                variant="outline"
                className="mt-3"
                onClick={handleProcess}
                disabled={loading}
            >
                {loading ? "Procesando..." : "Procesar"}
            </Button>

            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

            {result && (
                <div className="p-4 border rounded mt-4 space-y-2">
                    <p className="text-xs text-gray-400">Vista previa:</p>
                    <h2 className="font-bold">{result.filename}</h2>
                    <p className="text-xs text-gray-500">{result.format}</p>
                    <pre className="whitespace-pre-wrap text-sm">
                        {result.content}
                    </pre>
                </div>
            )}
        </>
    )
}