"use client";

import { FileText, Folder, MoreVertical, Search, Upload, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function DocumentsPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const router = useRouter();

    const fetchDocs = () => {
        setLoading(true);
        fetch("/api/documents")
            .then(res => res.json())
            .then(data => {
                if (!data.error) setDocuments(data);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchDocs();
    }, []);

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

    const filteredDocs = documents.filter(doc =>
        doc.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full max-w-5xl mx-auto w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">Documents</h1>
                    <p className="text-muted-foreground mt-1">Manage your files, PDFs, and study notes.</p>
                </div>
                <div className="flex gap-2">
                    <Link
                        href="/dashboard/editor"
                        className="inline-flex items-center justify-center rounded-md border text-sm font-medium transition-colors hover:bg-muted h-10 px-4 gap-2"
                    >
                        <Folder className="h-4 w-4" />
                        New Doc
                    </Link>
                    <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        id="docs-page-upload"
                        onChange={handleFileChange}
                    />
                    <label
                        htmlFor="docs-page-upload"
                        className={`inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground text-sm font-medium shadow hover:bg-primary/90 h-10 px-4 gap-2 transition-colors cursor-pointer ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                    >
                        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        {isUploading ? 'Uploading...' : 'Upload'}
                    </label>
                </div>
            </header>

            <div className="bg-card shadow-sm rounded-xl border flex-1 p-0 overflow-hidden flex flex-col min-h-[400px]">
                {/* Search Bar */}
                <div className="p-4 border-b bg-muted/20 flex gap-4 items-center">
                    <div className="relative flex-1 max-w-sm">
                        <div className="absolute inset-y-0 left-3 flex items-center justify-center pointer-events-none text-muted-foreground">
                            <Search className="h-4 w-4" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search documents..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full bg-background border rounded-md pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                    </div>
                    {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </div>

                {/* List of Docs */}
                <div className="flex-1 overflow-auto">
                    {filteredDocs.length > 0 ? (
                        <table className="w-full text-sm text-left whitespace-nowrap">
                            <thead className="bg-muted/40 text-muted-foreground uppercase text-xs sticky top-0 z-10 backdrop-blur-md">
                                <tr>
                                    <th scope="col" className="px-6 py-4 font-medium tracking-wider">Name</th>
                                    <th scope="col" className="px-6 py-4 font-medium tracking-wider">Date Modified</th>
                                    <th scope="col" className="px-6 py-4 font-medium tracking-wider w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredDocs.map((doc) => (
                                    <motion.tr
                                        key={doc.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        whileHover={{ backgroundColor: "rgba(var(--muted), 0.4)" }}
                                        className="group"
                                    >
                                        <td className="px-6 py-4 flex items-center gap-3">
                                            <div className="p-2 rounded-md bg-primary/10 text-primary">
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <Link href={`/dashboard/editor?id=${doc.id}`} className="font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-primary rounded-sm truncate max-w-[300px] block">
                                                {doc.title}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            {new Date(doc.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-muted-foreground hover:text-foreground p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 outline-none focus:ring-2 focus:ring-primary">
                                                <MoreVertical className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground h-full">
                            <Search className="h-12 w-12 mb-4 opacity-20" />
                            <p className="text-lg font-medium text-foreground">
                                {loading ? "Loading documents..." : "No documents found"}
                            </p>
                            <p className="text-sm">Try using different search terms or upload a new PDF.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
