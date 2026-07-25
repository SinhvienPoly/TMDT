"use client";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";

// Commands
import { $getNearestNodeOfType, mergeRegister } from "@lexical/utils";
import {
    CAN_REDO_COMMAND,
    CAN_UNDO_COMMAND,
    FORMAT_ELEMENT_COMMAND,
    FORMAT_TEXT_COMMAND,
    INDENT_CONTENT_COMMAND,
    OUTDENT_CONTENT_COMMAND,
    REDO_COMMAND,
    UNDO_COMMAND,
    $getSelection,
    $isRangeSelection,
    SELECTION_CHANGE_COMMAND,
    ElementFormatType,
} from "lexical";

import { $setBlocksType } from "@lexical/selection";
import { $createHeadingNode, $isHeadingNode, HeadingTagType } from "@lexical/rich-text";
import { $isListNode, INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND, ListNode } from "@lexical/list";
import { INSERT_TABLE_COMMAND } from "@lexical/table";
import { $patchStyleText } from "@lexical/selection";
import { useCallback, useEffect, useState } from "react";

// Icons
import {
    MdUndo,
    MdRedo,
    MdFormatBold,
    MdFormatItalic,
    MdFormatUnderlined,
    MdFormatAlignLeft,
    MdFormatAlignCenter,
    MdFormatAlignRight,
    MdFormatListBulleted,
    MdFormatListNumbered,
    MdFormatIndentIncrease,
    MdFormatIndentDecrease,
    MdTableChart,
    MdImage,
} from "react-icons/md";

//
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "../ui/separator";
import ControlImage from "../control-image";
import type { ResourceApiResponse } from "@/lib/cloudinary";

type ToolbarPluginProps = {
    resourceImages: ResourceApiResponse | null;
};

const ToolbarPlugin = ({ resourceImages }: ToolbarPluginProps) => {
    const [editor] = useLexicalComposerContext();

    // Trạng thái nút bấm
    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);
    const [isBold, setIsBold] = useState(false);
    const [isItalic, setIsItalic] = useState(false);
    const [isUnderline, setIsUnderline] = useState(false);
    const [blockType, setBlockType] = useState("paragraph");

    // Hàm thay đổi Heading
    const formatHeading = (headingSize: HeadingTagType) => {
        editor.update(() => {
            const selection = $getSelection();
            if ($isRangeSelection(selection)) {
                $setBlocksType(selection, () => $createHeadingNode(headingSize));
            }
        });
    };

    // Hàm đổi màu chữ
    const onColorChange = (color: string) => {
        editor.update(() => {
            const selection = $getSelection();
            if (selection !== null) {
                $patchStyleText(selection, { color });
            }
        });
    };

    // Hàm helper để render class cho nút Active

    // Hàm cập nhật trạng thái Toolbar dựa trên Selection
    const updateToolbar = useCallback(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
            // Kiểm tra định dạng văn bản (Inline styles)
            setIsBold(selection.hasFormat("bold"));
            setIsItalic(selection.hasFormat("italic"));
            setIsUnderline(selection.hasFormat("underline"));

            // Kiểm tra định dạng khối (Block types)
            const anchorNode = selection.anchor.getNode();
            const element = anchorNode.getKey() === "root" ? anchorNode : anchorNode.getTopLevelElementOrThrow();

            const elementKey = element.getKey();
            const elementDOM = editor.getElementByKey(elementKey);

            if (elementDOM !== null) {
                if ($isListNode(element)) {
                    const parentList = $getNearestNodeOfType<ListNode>(anchorNode, ListNode);
                    const type = parentList ? parentList.getListType() : element.getListType();
                    setBlockType(type); // 'bullet' hoặc 'number'
                } else {
                    const type = $isHeadingNode(element) ? element.getTag() : element.getType();
                    setBlockType(type);
                }
            }
        }
    }, [editor]);

    // Đăng ký lắng nghe trạng thái Undo/Redo
    useEffect(() => {
        return mergeRegister(
            editor.registerUpdateListener(({ editorState }) => {
                editorState.read(() => updateToolbar());
            }),
            editor.registerCommand(
                SELECTION_CHANGE_COMMAND,
                () => {
                    updateToolbar();
                    return false;
                },
                1,
            ),
            editor.registerCommand(
                CAN_UNDO_COMMAND,
                (payload) => {
                    setCanUndo(payload);
                    return false;
                },
                1,
            ),
            editor.registerCommand(
                CAN_REDO_COMMAND,
                (payload) => {
                    setCanRedo(payload);
                    return false;
                },
                1,
            ),
        );
    }, [editor, updateToolbar]);

    const getBtnClass = (active: boolean) =>
        `p-2 rounded transition-colors ${
            active ? "bg-blue-100 text-blue-600 font-bold" : "hover:bg-gray-200 dark:hover:bg-gray-700 text-primary"
        } disabled:opacity-30`;

    const btnClass =
        "p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded font-bold flex items-center justify-center min-w-[32px]";

    return (
        <div className="flex gap-2 p-2 border-b bg-gray-100 dark:bg-zinc-900 rounded-t-lg overflow-x-auto   ">
            {/* Group: History */}
            <button
                type="button"
                disabled={!canUndo}
                onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
                className={btnClass}
                title="Undo"
            >
                <MdUndo size={20} />
            </button>
            <button
                type="button"
                disabled={!canRedo}
                onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
                className={btnClass}
                title="Redo"
            >
                <MdRedo size={20} />
            </button>

            <Separator orientation="vertical" />

            {/* Headings */}

            <Select defaultValue="h3" onValueChange={(value) => formatHeading(value as HeadingTagType)}>
                <SelectTrigger className="w-20" title="Heading">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent position={"item-aligned"}>
                    <SelectGroup>
                        <SelectItem value="h1">Heading 1</SelectItem>
                        <SelectItem value="h2">Heading 2</SelectItem>
                        <SelectItem value="h3">Paragraph</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>

            <Separator orientation="vertical" />

            {/* Basic Format */}
            <button
                type="button"
                onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
                className={getBtnClass(isBold)}
            >
                <MdFormatBold size={18} />
            </button>

            <button
                type="button"
                onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
                className={getBtnClass(isItalic)}
            >
                <MdFormatItalic size={18} />
            </button>

            <button
                type="button"
                onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
                className={getBtnClass(isUnderline)}
            >
                <MdFormatUnderlined size={18} />
            </button>

            <Separator orientation="vertical" />

            {/* Color Picker */}
            <div className="relative flex items-center px-2">
                <input
                    type="color"
                    onChange={(e) => {
                        const color = e.target.value;
                        editor.update(() => onColorChange(color));
                    }}
                    className="w-6 h-6 p-0 border-none bg-transparent cursor-pointer"
                    title="Text Color"
                />
            </div>

            <Separator orientation="vertical" />

            {/* Alignment - Note: Cần thêm state alignment nếu muốn active chi tiết */}

            <Select
                defaultValue="left"
                onValueChange={(value) => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, value as ElementFormatType)}
            >
                <SelectTrigger title="Alignment">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent position={"item-aligned"}>
                    <SelectGroup>
                        <SelectItem value="left">
                            <MdFormatAlignLeft size={18} />
                        </SelectItem>
                        <SelectItem value="center">
                            <MdFormatAlignCenter size={18} />
                        </SelectItem>
                        <SelectItem value="right">
                            <MdFormatAlignRight size={18} />
                        </SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>

            <Separator orientation="vertical" />

            {/* Lists */}
            <button
                type="button"
                onClick={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)}
                className={getBtnClass(blockType === "bullet")}
            >
                <MdFormatListBulleted size={18} />
            </button>

            <button
                type="button"
                onClick={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)}
                className={getBtnClass(blockType === "number")}
            >
                <MdFormatListNumbered size={18} />
            </button>

            <button
                type="button"
                onClick={() => editor.dispatchCommand(OUTDENT_CONTENT_COMMAND, undefined)}
                className={getBtnClass(false)}
            >
                <MdFormatIndentDecrease size={18} />
            </button>
            <button
                type="button"
                onClick={() => editor.dispatchCommand(INDENT_CONTENT_COMMAND, undefined)}
                className={getBtnClass(false)}
            >
                <MdFormatIndentIncrease size={18} />
            </button>

            <Separator orientation="vertical" />

            {/* Group: Insert */}
            <button
                type="button"
                onClick={() => editor.dispatchCommand(INSERT_TABLE_COMMAND, { columns: "3", rows: "3" })}
                className={btnClass}
                title="Insert Table"
            >
                <MdTableChart size={20} />
            </button>

            <Separator orientation="vertical" />

            <ControlImage resourceImages={resourceImages}>
                <button type="button" className={btnClass} title="Insert Image">
                    <MdImage size={18} />
                </button>
            </ControlImage>
        </div>
    );
};

export default ToolbarPlugin;
