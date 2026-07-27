import React, { useRef, useMemo, JSX } from "react";
import ReactQuill, { Quill } from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

// Đăng ký Font & Size tùy chỉnh nếu cần (Sử dụng các font tiêu chuẩn của Quill)
// Quill.import has an unknown return type in some typings; coerce to any for mutating
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Font = Quill.import("formats/font") as any;
Font.whitelist = ["sans-serif", "serif", "monospace"];
Quill.register(Font, true);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Size = Quill.import("formats/size") as any;
Size.whitelist = ["small", false, "large", "huge"];
Quill.register(Size, true);

interface FullOptionEditorProps {
    value: string;
    onChange: (content: string) => void;
    placeholder?: string;
}

export default function FullOptionEditor({
    value,
    onChange,
    placeholder = "Nhập nội dung đầy đủ tính năng tại đây...",
}: FullOptionEditorProps): JSX.Element {
    const quillRef = useRef<ReactQuill | null>(null);

    // Custom handler xử lý chèn ảnh (Upload file / URL)
    const imageHandler = (): void => {
        const editor = quillRef.current?.getEditor();
        if (!editor) return;

        const choice = confirm("Bấm OK để tải ảnh từ máy tính, bấm Cancel để nhập URL");

        if (choice) {
            const input = document.createElement("input");
            input.setAttribute("type", "file");
            input.setAttribute("accept", "image/*");
            input.click();

            input.onchange = () => {
                const file = input.files?.[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = () => {
                        const range = editor.getSelection(true);
                        editor.insertEmbed(range.index, "image", reader.result);
                    };
                    reader.readAsDataURL(file);
                }
            };
        } else {
            const url = prompt("Nhập đường dẫn hình ảnh (URL):");
            if (url) {
                const range = editor.getSelection(true);
                editor.insertEmbed(range.index, "image", url);
            }
        }
    };

    // Custom handler cho Undo / Redo
    const undoHandler = (): void => {
        const editor = quillRef.current?.getEditor();
        editor?.history.undo();
    };

    const redoHandler = (): void => {
        const editor = quillRef.current?.getEditor();
        editor?.history.redo();
    };

    // Cấu hình Full Option Toolbar
    const modules = useMemo(
        () => ({
            toolbar: {
                container: [
                    // 1. Phông chữ & Kích thước
                    [{ font: Font.whitelist }, { size: Size.whitelist }],

                    // 2. Định dạng Tiêu đề (Headings)
                    [{ header: [1, 2, 3, 4, 5, 6, false] }],

                    // 3. Định dạng văn bản cơ bản
                    ["bold", "italic", "underline", "strike"],

                    // 4. Chỉ số trên / Chỉ số dưới (Superscript / Subscript)
                    [{ script: "sub" }, { script: "super" }],

                    // 5. Màu sắc chữ và Màu nền Highlight
                    [{ color: [] }, { background: [] }],

                    // 6. Căn lề (Alignment)
                    [{ align: [] }],

                    // 7. Danh sách & Thụt lề (Indent)
                    [{ list: "ordered" }, { list: "bullet" }, { list: "check" }],
                    [{ indent: "-1" }, { indent: "+1" }],

                    // 8. Hướng văn bản (Trái -> Phải, Phải -> Trái)
                    [{ direction: "rtl" }],

                    // 9. Khối trích dẫn & Code Block
                    ["blockquote", "code-block"],

                    // 10. Chèn Media (Link, Image, Video, Bảng)
                    ["link", "image", "video"],

                    // 11. Xóa định dạng & Lịch sử
                    ["clean"],
                ],
                handlers: {
                    image: imageHandler,
                },
            },
            history: {
                delay: 500,
                maxStack: 100,
                userOnly: true,
            },
        }),
        [],
    );

    // Khai báo toàn bộ Formats cho phép
    const formats = [
        "font",
        "size",
        "header",
        "bold",
        "italic",
        "underline",
        "strike",
        "script",
        "color",
        "background",
        "align",
        "list",
        "indent",
        "direction",
        "blockquote",
        "code-block",
        "link",
        "image",
        "video",
    ];

    return (
        <div className="full-option-editor">
            {/* Nút Undo/Redo ngoài nếu muốn bổ sung thao tác nhanh */}
            <div style={{ marginBottom: "8px", display: "flex", gap: "8px" }}>
                <button type="button" onClick={undoHandler} style={btnStyle}>
                    ↩️ Undo
                </button>
                <button type="button" onClick={redoHandler} style={btnStyle}>
                    ↪️ Redo
                </button>
            </div>

            <ReactQuill
                ref={quillRef}
                theme="snow"
                value={value}
                onChange={onChange}
                modules={modules}
                formats={formats}
                placeholder={placeholder}
            />
        </div>
    );
}

const btnStyle: React.CSSProperties = {
    padding: "4px 12px",
    borderRadius: "4px",
    border: "1px solid #ccc",
    background: "#fff",
    cursor: "pointer",
    fontSize: "13px",
};
