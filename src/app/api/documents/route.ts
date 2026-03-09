import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const documents = await prisma.document.findMany({
            where: { userId: "public" },
            orderBy: { createdAt: "desc" },
            take: 10
        });

        return NextResponse.json(documents);
    } catch (error) {
        console.error("Fetch documents error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, content } = body;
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
                title: title || "Untitled Document",
                content,
                userId: dummyUserId,
            },
        });

        return NextResponse.json(doc);
    } catch (error) {
        console.error("Create document error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
