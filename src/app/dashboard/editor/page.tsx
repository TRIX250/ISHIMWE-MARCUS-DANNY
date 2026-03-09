"use client";

import { RichTextEditor } from "@/components/editor/RichTextEditor";
import { AiChatPanel } from "@/components/chat/AiChatPanel";
import { Download, Save, Maximize2, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";

function EditorContent() {
    const searchParams = useSearchParams();
    const id = searchParams.get("id");
    const [documentData, setDocumentData] = useState<{ title: string; content: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const [currentContent, setCurrentContent] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (id) {
            setLoading(true);
            fetch(`/api/documents/${id}`)
                .then(res => res.json())
                .then(data => {
                    if (data.error) {
                        console.error(data.error);
                    } else {
                        setDocumentData({
                            title: data.title,
                            content: data.content
                        });
                        setCurrentContent(data.content);
                    }
                })
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [id]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const url = id ? `/api/documents/${id}` : "/api/documents";
            const method = id ? "PATCH" : "POST";

            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: documentData?.title || "New Document",
                    content: currentContent,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                if (!id) {
                    window.location.href = `/dashboard/editor?id=${data.id}`;
                } else {
                    alert("Document saved successfully!");
                }
            } else {
                alert("Failed to save document.");
            }
        } catch (error) {
            console.error("Save error:", error);
            alert("An error occurred while saving.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        const editorElement = document.querySelector('.editor-prose');
        const text = editorElement?.textContent || "Empty Document";
        const lines = doc.splitTextToSize(text, 180);
        doc.text(lines, 10, 10);
        doc.save(`${documentData?.title || "document"}.pdf`);
    };

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center h-full">
                <div className="text-center">
                    <Loader2 className="h-10 w-10 animate-spin mx-auto text-primary mb-4" />
                    <p className="text-lg font-medium text-foreground">Loading document...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full overflow-hidden animate-in fade-in zoom-in-95 duration-500">
            <div className="flex items-center justify-between pb-4 border-b">
                <div className="flex-1 min-w-0">
                    <h1 className="text-2xl font-bold truncate">
                        {documentData?.title || "New Document"}
                    </h1>
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                        {id ? (
                            <span className="flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                                Online Document
                            </span>
                        ) : (
                            "Draft Document"
                        )}
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="inline-flex items-center justify-center rounded-md border text-sm font-medium transition-colors hover:bg-muted h-10 px-4 gap-2 shadow-sm disabled:opacity-50"
                    >
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        {isSaving ? "Saving..." : "Save Draft"}
                    </button>
                    <button
                        onClick={handleExportPDF}
                        className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground text-sm font-medium shadow hover:bg-primary/90 h-10 px-4 gap-2 transition-colors"
                    >
                        <Download className="h-4 w-4" />
                        Export PDF
                    </button>
                </div>
            </div>

            <div className="flex-1 flex gap-6 pt-6 overflow-hidden">
                <div className="flex-1 overflow-hidden h-full flex flex-col">
                    <RichTextEditor
                        content={documentData?.content}
                        onUpdate={(html) => setCurrentContent(html)}
                    />
                </div>
                <div className="w-[350px] shrink-0 h-full overflow-hidden flex flex-col hidden xl:flex">
                    <AiChatPanel />
                </div>
            </div>
        </div>
    );
}

export default function EditorPage() {
    return (
        <Suspense fallback={
            <div className="flex-1 flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        }>
            <EditorContent />
        </Suspense>
    );
}
