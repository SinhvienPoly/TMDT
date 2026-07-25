"use client";
import { ReactNode } from "react";

import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { TableNode, TableCellNode, TableRowNode } from "@lexical/table";
import { ListNode, ListItemNode } from "@lexical/list";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";

import theme from "./theme-editor";
import ToolbarPlugin from "./toolbar-editor";

import { cn } from "@/lib/utils";
import type { ResourceApiResponse } from "@/lib/cloudinary";

type EditorProps = {
    children: ReactNode;
    resourceImages: ResourceApiResponse | null;
};

const initialConfig = {
    namespace: "NextJs16Editor",
    theme,
    onError: (error: Error) => console.error(error),
    nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode, TableNode, TableCellNode, TableRowNode],
};

const Editor = ({ children, resourceImages }: EditorProps) => {
    return (
        <div className={cn("max-w-4xl mx-auto", "border border-input rounded-md", "")}>
            <LexicalComposer initialConfig={initialConfig}>
                <ToolbarPlugin resourceImages={resourceImages} />
                <div className="relative">
                    <RichTextPlugin
                        contentEditable={
                            <ContentEditable className="min-h-62.5 p-4 outline-none bg-transparent rounded-md" />
                        }
                        placeholder={
                            <div className="absolute top-4 left-4 text-gray-400 pointer-events-none">Viết gì đó...</div>
                        }
                        ErrorBoundary={LexicalErrorBoundary}
                    />

                    {children}
                </div>
                <HistoryPlugin />
                <ListPlugin />
            </LexicalComposer>
        </div>
    );
};

export default Editor;
