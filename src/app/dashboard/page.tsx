"use client";

import { FileText, Plus, Upload, Sparkles, LayoutPanelLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DashboardHome() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const router = useRouter();

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setIsUploading(true);
            try {
                const formData = new FormData();
                formData.append("file", file);

                const response = await fetch("/api/upload", {
                    method: "POST",
                    body: formData,
                });

                if (response.ok) {
                    const data = await response.json();
                    router.push(`/dashboard/editor?id=${data.id}`);
                } else {
                    const error = await response.json();
                    alert(`Upload failed: ${error.error || "Unknown error"}`);
                }
            } catch (error) {
                console.error("Upload error:", error);
                alert("An error occurred during upload.");
            } finally {
                setIsUploading(false);
                e.target.value = '';
            }
        }
    };

    const [documents, setDocuments] = useState<any[]>([]);
    const [isLoadingDocs, setIsLoadingDocs] = useState(false);

    useEffect(() => {
        setIsLoadingDocs(true);
        fetch("/api/documents")
            .then(res => res.json())
            .then(data => {
                if (!data.error) setDocuments(data);
            })
            .catch(console.error)
            .finally(() => setIsLoadingDocs(false));
    }, []);

    return (
        <div className="max-w-5xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
            {/* Same header code... */}
            <header className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
                        Welcome to AI PDF Studio
                    </h1>
                    <p className="mt-2 text-lg text-muted-foreground">
                        Create, edit, analyze, and learn from your documents using AI.
                    </p>
                </div>
                <div className="flex gap-4">
                    <Link
                        href="/dashboard/editor"
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-6 py-2 gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        New Document
                    </Link>
                    <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                    />
                    <button
                        onClick={handleImportClick}
                        disabled={isUploading}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-10 px-6 py-2 gap-2"
                    >
                        {isUploading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Upload className="h-4 w-4" />
                        )}
                        {isUploading ? "Uploading..." : "Import PDF"}
                    </button>
                </div>
            </header>

            {/* Same features grid... */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                {[
                    {
                        title: "Smart Editor",
                        icon: LayoutPanelLeft,
                        desc: "Write fully formatted documents seamlessly inside our rich-text editor and export as PDF instantly.",
                    },
                    {
                        title: "AI Analysis",
                        icon: Sparkles,
                        desc: "Ask the AI assistant about any uploaded PDF to get explanations, summaries, and study notes.",
                    },
                    {
                        title: "Total Control",
                        icon: FileText,
                        desc: "Convert text into PDFs, modify existing documents, or manage your structured workspace easily.",
                    },
                ].map((feature, i) => (
                    <motion.div
                        key={i}
                        whileHover={{ y: -5 }}
                        className="relative group rounded-xl border bg-card text-card-foreground shadow-sm p-6 hover:shadow-md transition-all duration-300"
                    >
                        <div className="flex items-center space-x-4 mb-4">
                            <div className="p-3 bg-primary/10 rounded-lg text-primary">
                                <feature.icon className="h-6 w-6" />
                            </div>
                            <h3 className="font-semibold text-lg">{feature.title}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {feature.desc}
                        </p>
                    </motion.div>
                ))}
            </section>

            <section className="pt-8">
                <h2 className="text-xl font-bold tracking-tight mb-4 flex items-center gap-2">
                    Recent Documents
                    {isLoadingDocs && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </h2>

                {documents.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {documents.map((doc) => (
                            <Link
                                key={doc.id}
                                href={`/dashboard/editor?id=${doc.id}`}
                                className="flex flex-col p-4 rounded-xl border bg-card hover:border-primary/50 transition-all hover:shadow-sm"
                            >
                                <div className="p-2 bg-primary/5 rounded-md w-fit mb-3">
                                    <FileText className="h-5 w-5 text-primary" />
                                </div>
                                <h3 className="font-medium text-sm truncate">{doc.title}</h3>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {new Date(doc.createdAt).toLocaleDateString()}
                                </p>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
                        <div className="p-12 text-center bg-muted/20">
                            <div className="h-16 w-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4 text-muted-foreground/50">
                                <FileText className="h-8 w-8" />
                            </div>
                            <h3 className="text-lg font-medium text-foreground mb-1">No documents yet</h3>
                            <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
                                Get started by creating a new document or importing an existing PDF file to analyze.
                            </p>
                            <button
                                onClick={handleImportClick}
                                disabled={isUploading}
                                className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md transition-colors inline-flex items-center gap-2"
                            >
                                {isUploading && <Loader2 className="h-4 w-4 animate-spin" />}
                                {isUploading ? "Processing..." : "Upload File"}
                            </button>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}
