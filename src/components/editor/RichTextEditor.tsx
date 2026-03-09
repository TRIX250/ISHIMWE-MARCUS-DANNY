"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Strike from "@tiptap/extension-strike";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import {
    Bold, Italic, List, ListOrdered, Heading1, Heading2, Heading3,
    Underline as UnderlineIcon, Strikethrough, Quote, Code,
    Link as LinkIcon, Image as ImageIcon, AlignLeft, AlignCenter,
    AlignRight, Highlighter, CheckSquare, Undo, Redo, Minus,
    ChevronDown, Download
} from "lucide-react";
import { useCallback, useEffect } from "react";
import { jsPDF } from "jspdf";

export function RichTextEditor({ content, onUpdate }: { content?: string, onUpdate?: (html: string) => void }) {
    const editor = useEditor({
        onUpdate: ({ editor }) => {
            if (onUpdate) {
                onUpdate(editor.getHTML());
            }
        },
        extensions: [
            StarterKit,
            Underline,
            Strike,
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'cursor-pointer'
                }
            }),
            Image,
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
            Highlight,
            TaskList,
            TaskItem.configure({
                nested: true,
            }),
        ],
        content: content || `
            <h1>My New Document</h1>
            <p>Start writing your document here...</p>
            <ul data-type="taskList">
                <li data-checked="false"><label><input type="checkbox"><span>First task</span></label></li>
            </ul>
        `,
        immediatelyRender: false,
    });

    // Update content if it changes from outside
    useEffect(() => {
        if (editor && content && content !== editor.getHTML()) {
            editor.commands.setContent(content);
        }
    }, [editor, content]);

    const addImage = useCallback(() => {
        const url = window.prompt('URL');
        if (url && editor) {
            editor.chain().focus().setImage({ src: url }).run();
        }
    }, [editor]);

    const setLink = useCallback(() => {
        if (!editor) return;
        const previousUrl = editor.getAttributes('link').href;
        const url = window.prompt('URL', previousUrl);
        if (url === null) return;
        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }
        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }, [editor]);

    const exportToPDF = useCallback(() => {
        if (!editor) return;
        const doc = new jsPDF();
        const text = editor.getText();
        const lines = doc.splitTextToSize(text, 180);
        doc.text(lines, 10, 10);
        doc.save('document.pdf');
    }, [editor]);

    if (!editor) {
        return null;
    }

    const ToolbarButton = ({
        onClick,
        isActive = false,
        children,
        title
    }: {
        onClick: () => void,
        isActive?: boolean,
        children: React.ReactNode,
        title?: string
    }) => (
        <button
            onClick={onClick}
            title={title}
            className={`p-1.5 rounded-md transition-colors hover:bg-muted ${isActive ? 'bg-primary/20 text-primary' : 'text-muted-foreground'
                }`}
        >
            {children}
        </button>
    );

    return (
        <div className="flex flex-col h-full bg-card rounded-xl border shadow-sm overflow-hidden min-h-[600px]">
            {/* Extended Menu Bar */}
            <div className="flex flex-wrap items-center gap-1 p-2 border-b bg-muted/30">
                <div className="flex items-center gap-1 pr-2 border-r">
                    <ToolbarButton onClick={() => editor.chain().focus().undo().run()} title="Undo">
                        <Undo className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton onClick={() => editor.chain().focus().redo().run()} title="Redo">
                        <Redo className="w-4 h-4" />
                    </ToolbarButton>
                </div>

                <div className="flex items-center gap-1 px-2 border-r">
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        isActive={editor.isActive('bold')}
                        title="Bold"
                    >
                        <Bold className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        isActive={editor.isActive('italic')}
                        title="Italic"
                    >
                        <Italic className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleUnderline().run()}
                        isActive={editor.isActive('underline')}
                        title="Underline"
                    >
                        <UnderlineIcon className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                        isActive={editor.isActive('strike')}
                        title="Strike"
                    >
                        <Strikethrough className="w-4 h-4" />
                    </ToolbarButton>
                </div>

                <div className="flex items-center gap-1 px-2 border-r">
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                        isActive={editor.isActive('heading', { level: 1 })}
                        title="Heading 1"
                    >
                        <Heading1 className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                        isActive={editor.isActive('heading', { level: 2 })}
                        title="Heading 2"
                    >
                        <Heading2 className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                        isActive={editor.isActive('heading', { level: 3 })}
                        title="Heading 3"
                    >
                        <Heading3 className="w-4 h-4" />
                    </ToolbarButton>
                </div>

                <div className="flex items-center gap-1 px-2 border-r">
                    <ToolbarButton
                        onClick={() => editor.chain().focus().setTextAlign('left').run()}
                        isActive={editor.isActive({ textAlign: 'left' })}
                        title="Align Left"
                    >
                        <AlignLeft className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().setTextAlign('center').run()}
                        isActive={editor.isActive({ textAlign: 'center' })}
                        title="Align Center"
                    >
                        <AlignCenter className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().setTextAlign('right').run()}
                        isActive={editor.isActive({ textAlign: 'right' })}
                        title="Align Right"
                    >
                        <AlignRight className="w-4 h-4" />
                    </ToolbarButton>
                </div>

                <div className="flex items-center gap-1 px-2 border-r">
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        isActive={editor.isActive('bulletList')}
                        title="Bullet List"
                    >
                        <List className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        isActive={editor.isActive('orderedList')}
                        title="Ordered List"
                    >
                        <ListOrdered className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleTaskList().run()}
                        isActive={editor.isActive('taskList')}
                        title="Task List"
                    >
                        <CheckSquare className="w-4 h-4" />
                    </ToolbarButton>
                </div>

                <div className="flex items-center gap-1 px-2">
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleBlockquote().run()}
                        isActive={editor.isActive('blockquote')}
                        title="Blockquote"
                    >
                        <Quote className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleCode().run()}
                        isActive={editor.isActive('code')}
                        title="Inline Code"
                    >
                        <Code className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHighlight().run()}
                        isActive={editor.isActive('highlight')}
                        title="Highlight"
                    >
                        <Highlighter className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton onClick={setLink} isActive={editor.isActive('link')} title="Insert Link">
                        <LinkIcon className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton onClick={addImage} title="Insert Image">
                        <ImageIcon className="w-4 h-4" />
                    </ToolbarButton>
                    <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">
                        <Minus className="w-4 h-4" />
                    </ToolbarButton>
                </div>

                <div className="flex-1" />

                <button
                    onClick={exportToPDF}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors ml-2"
                >
                    <Download className="w-3.5 h-3.5" />
                    Export PDF
                </button>
            </div>

            {/* Editor Content Area */}
            <div className="flex-1 overflow-y-auto p-12 relative bg-muted/50 transition-colors duration-200">
                <div className="max-w-4xl mx-auto shadow-lg border p-12 min-h-[1056px] bg-background rounded-sm">
                    <EditorContent
                        editor={editor}
                        className="editor-prose outline-none placeholder:text-muted-foreground/50 max-w-none text-foreground"
                    />
                </div>
            </div>
        </div>
    );
}
