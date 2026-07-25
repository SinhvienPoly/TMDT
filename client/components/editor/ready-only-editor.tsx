"use client";

import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";

const ReadOnlyEditor = ({ data }: { data: string }) => {
    const initialConfig = {
        namespace: "Viewer",
        editable: false, // Tắt chế độ chỉnh sửa
        editorState: data, // Truyền trực tiếp chuỗi JSON vào đây
        theme: {},
        onError: console.error,
    };

    return (
        <LexicalComposer initialConfig={initialConfig}>
            <RichTextPlugin
                contentEditable={<ContentEditable className="read-only-editor" />}
                placeholder={null}
                ErrorBoundary={LexicalErrorBoundary}
            />
        </LexicalComposer>
    );
};

export default ReadOnlyEditor;
