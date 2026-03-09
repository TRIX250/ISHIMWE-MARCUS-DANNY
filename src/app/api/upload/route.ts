import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { execSync } from "child_process";

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File | null;
        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        let textContent = "";

        if (file.type === "application/pdf") {
            try {
                // Use 'pdftotext -layout' to maintain the visual arrangement of the PDF
                const rawText = execSync("pdftotext -layout - -", {
                    input: buffer,
                    encoding: "utf-8"
                });

                // Convert plain text to basic HTML paragraphs for Tiptap
                // This helps "arrange" the text as requested by the user
                textContent = rawText
                    .split(/\n\s*\n/) // Split by double newlines to find paragraphs
                    .map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`) // Preserve single newlines with <br>
                    .join("");
            } catch (pdfError) {
                console.error("PDF Parsing error using pdftotext:", pdfError);
                return NextResponse.json({ error: "Failed to parse PDF" }, { status: 500 });
            }
        } else if (file.type.startsWith("text/")) {
            textContent = buffer.toString("utf-8");
        } else {
            return NextResponse.json({ error: "Unsupported file type" }, { status: 415 });
        }

        // For demo purposes we assign to a dummy userId; replace with real auth later
        const dummyUserId = "public";

        // Ensure user exists
        await prisma.user.upsert({
            where: { id: dummyUserId },
            update: {},
            create: {
                id: dummyUserId,
                email: "public@example.com",
                name: "Public User"
            }
        });

        const doc = await prisma.document.create({
            data: {
                title: file.name,
                content: textContent,
                userId: dummyUserId,
            },
        });

        return NextResponse.json({ id: doc.id, title: doc.title });
    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
