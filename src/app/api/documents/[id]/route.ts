import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = await params;
        const document = await prisma.document.findUnique({
            where: { id },
        });

        if (!document) {
            return NextResponse.json({ error: "Document not found" }, { status: 404 });
        }

        return NextResponse.json(document);
    } catch (error) {
        console.error("Fetch document error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { title, content } = body;

        const updatedDoc = await prisma.document.update({
            where: { id },
            data: {
                title,
                content,
            },
        });

        return NextResponse.json(updatedDoc);
    } catch (error) {
        console.error("Update document error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
