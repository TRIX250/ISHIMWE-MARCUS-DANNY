# AI PDF Studio

An AI-powered PDF editing and productivity platform.

## Features
- **PDF Import:** Upload PDFs and extract text with high-quality layout preservation.
- **Smart Editor:** Rich-text editor with support for headings, lists, formatting, and task items.
- **AI Analysis:** Chat with your documents using the integrated AI Study Assistant.
- **Dark Mode:** Full theme support for focused work.
- **PDF Export:** Convert your edited documents back to PDF format.

## Getting Started

### Prerequisites
 This project uses the `pdftotext` utility for reliable PDF text extraction. You must have `poppler-utils` installed on your system.
 
 #### Linux (Ubuntu/Debian)
 ```bash
 sudo apt-get install poppler-utils
 ```

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Initialize the database:
   ```bash
   npx prisma db push
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## Tech Stack
- **Framework:** [Next.js](https://nextjs.org) (App Router)
- **Database:** SQLite with [Prisma](https://prisma.io)
- **Editor:** [Tiptap](https://tiptap.dev)
- **Styling:** CSS / TailwindCSS
- **PDF Extraction:** `pdftotext` (system utility)
