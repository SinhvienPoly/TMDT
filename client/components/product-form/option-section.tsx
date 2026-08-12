"use client";

// components/product-variant/OptionsSection.tsx
//
// Chịu trách nhiệm cho toàn bộ phần "Thuộc tính biến thể": thêm/xóa thuộc tính,
// thêm/xóa giá trị trong mỗi thuộc tính. Không biết gì về variants — VariantsSection
// tự lắng nghe thay đổi của options và tự đồng bộ lại bảng biến thể.

import { useState } from "react";
import { useFieldArray, useFormContext, useWatch, type Control, type UseFormRegister } from "react-hook-form";
import { Plus, X, Trash2, ChevronDown } from "lucide-react";
import type { FormValues } from "./variant-type";
import { nextId } from "./variant-type";

export default function OptionsSection() {
    const {
        control,
        register,
        getValues,
        formState: { errors },
    } = useFormContext<FormValues>();

    const optionsArray = useFieldArray({ control, name: "options" });
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    function addOption() {
        optionsArray.append({ id: nextId(), name: "", values: [] });
        setOpenIndex(optionsArray.fields.length);
    }

    function addOptionValue(index: number, raw: string) {
        const value = raw.trim();
        if (!value) return;
        const opt = getValues(`options.${index}`);
        if (opt.values.some((v) => v.toLowerCase() === value.toLowerCase())) return;
        optionsArray.update(index, { ...opt, values: [...opt.values, value] });
    }

    function removeOptionValue(index: number, value: string) {
        const opt = getValues(`options.${index}`);
        optionsArray.update(index, { ...opt, values: opt.values.filter((v) => v !== value) });
    }

    return (
        <div className="mb-8 rounded-lg border">
            <div className="flex items-center justify-between border-b px-5 py-3">
                <h2 className="text-sm font-semibold">Thuộc tính biến thể</h2>
                <button
                    type="button"
                    onClick={addOption}
                    className="flex items-center gap-1.5 rounded-md bg-[#242220] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#3a3733]"
                >
                    <Plus size={14} /> Thêm thuộc tính
                </button>
            </div>

            <div className="divide-y">
                {optionsArray.fields.length === 0 && (
                    <div className="px-5 py-8 text-center text-sm text-[#242220]/45">
                        Chưa có thuộc tính nào. Thêm &quot;Màu sắc&quot;, &quot;Kích thước&quot;, &quot;Chất
                        liệu&quot;...
                    </div>
                )}
                {optionsArray.fields.map((field, index) => (
                    <OptionRow
                        key={field.id}
                        control={control}
                        register={register}
                        index={index}
                        error={errors.options?.[index]?.name?.message ?? errors.options?.[index]?.values?.message}
                        onAddValue={(val) => addOptionValue(index, val)}
                        onRemoveValue={(val) => removeOptionValue(index, val)}
                        onRemoveOption={() => optionsArray.remove(index)}
                        isOpen={openIndex === index}
                        onToggle={() => setOpenIndex(openIndex === index ? null : index)}
                    />
                ))}
            </div>
        </div>
    );
}

// ============================================================
// Sub-component: một dòng thuộc tính
// ============================================================

interface OptionRowProps {
    control: Control<FormValues>;
    register: UseFormRegister<FormValues>;
    index: number;
    error?: string;
    onAddValue: (value: string) => void;
    onRemoveValue: (value: string) => void;
    onRemoveOption: () => void;
    isOpen: boolean;
    onToggle: () => void;
}

function OptionRow({
    control,
    register,
    index,
    error,
    onAddValue,
    onRemoveValue,
    onRemoveOption,
    isOpen,
    onToggle,
}: OptionRowProps) {
    // Chỉ subscribe vào đúng thuộc tính này — gõ ở dòng khác không làm dòng này re-render
    const option = useWatch({ control, name: `options.${index}` });
    const [draft, setDraft] = useState("");

    function submit() {
        if (draft.trim()) {
            onAddValue(draft);
            setDraft("");
        }
    }

    return (
        <div className="px-5 py-3.5">
            <div className="flex items-center gap-3">
                <button type="button" onClick={onToggle} aria-label="Mở/đóng thuộc tính">
                    <ChevronDown size={16} className={`transition-transform ${isOpen ? "rotate-0" : "-rotate-90"}`} />
                </button>
                <input
                    {...register(`options.${index}.name`)}
                    placeholder="Tên thuộc tính (VD: Màu sắc)"
                    aria-invalid={!!error}
                    className={`flex-1 border-b text-sm font-medium outline-none  ${
                        error ? "border-[#B54A3F]" : "border-transparent"
                    }`}
                />
                <span className="text-xs text-[#242220]/40">{option?.values.length ?? 0} giá trị</span>
                <button
                    type="button"
                    onClick={onRemoveOption}
                    className="hover:text-[#B54A3F]"
                    aria-label="Xóa thuộc tính"
                >
                    <Trash2 size={14} />
                </button>
            </div>
            {error && <p className="mt-1 pl-7 text-[11px] text-[#B54A3F]">{error}</p>}

            {isOpen && (
                <div className="mt-3 pl-7">
                    <div className="mb-2 flex flex-wrap gap-1.5">
                        {(option?.values ?? []).map((v) => (
                            <span key={v} className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs">
                                {v}
                                <button
                                    type="button"
                                    onClick={() => onRemoveValue(v)}
                                    className="hover:text-[#B54A3F]"
                                    aria-label={`Xóa ${v}`}
                                >
                                    <X size={11} />
                                </button>
                            </span>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <input
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    submit();
                                }
                            }}
                            placeholder="Nhập giá trị rồi Enter (VD: Đỏ)"
                            className="flex-1 rounded-md border px-2.5 py-1.5 text-xs outline-none focus:border-[#8A6A52]"
                        />
                        <button
                            type="button"
                            onClick={submit}
                            className="rounded-md border px-3 py-1.5 text-xs font-medium transition-colors"
                        >
                            Thêm
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
