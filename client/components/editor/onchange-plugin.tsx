import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useEffect } from "react";

type OnChangePluginProps = {
    onChange: (value: string) => void;
};

const OnChangePlugin = ({ onChange }: OnChangePluginProps) => {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
        return editor.registerUpdateListener(({ editorState }) => {
            // Chuyển đổi EditorState sang JSON string để lưu trữ
            const jsonString = JSON.stringify(editorState.toJSON());
            onChange(jsonString);
        });
    }, [editor, onChange]);

    return null;
};

export default OnChangePlugin;
