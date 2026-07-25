"use client";

import React, { useState, useMemo, useId, useEffect } from "react";
import Image from "next/image";

import { MdAdd, MdImage } from "react-icons/md";
import { LuSearch, LuListFilter } from "react-icons/lu";
import { Check, ChevronsUpDown, Trash2, ChevronDown, ChevronUp } from "lucide-react";

import { Command, CommandGroup, CommandInput, CommandItem, CommandList, CommandEmpty } from "@/components/ui/command";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import type { ResourceApiResponse } from "@/lib/cloudinary";
import ControlImage from "./control-image";
import { cn } from "@/lib/utils";
import { SelectTypeImageEnum } from "@/types/image";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "./ui/input-group";

// --- TYPES ---
interface Option {
    id: string;
    name: string;
    values: string[];
    isEditing: boolean;
}

interface VariantResult {
    id: string;
    name: string; // vd: "Red / S"
    url: string; // Hình ảnh
    price: number;
    available: number;
}

const SUGGESTED_NAMES = ["Size", "Color", "Material", "Style", "Weight"];

type VariantManagerProps = {
    resourceImages: ResourceApiResponse | null;
    onChange: (value: string) => void;
};

const VariantManager = ({ resourceImages, onChange }: VariantManagerProps) => {
    const autoId = useId();
    // --- STATE ---
    const [options, setOptions] = useState<Option[]>([
        { id: "1", name: "Color", values: ["Red", "Black"], isEditing: false },
        { id: "2", name: "Size", values: ["S", "M"], isEditing: false },
    ]);

    // 2. State CHÍNH THỨC lưu trữ mảng Variants trả về
    const [variantsCustomData, setVariantsCustomData] = useState<Record<string, Partial<VariantResult>>>({});

    const [groupBy, setGroupBy] = useState("Size");
    const [expandedGroups, setExpandedGroups] = useState<string[]>([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newOptionInputValue, setNewOptionInputValue] = useState("");
    const [activeOptIdForModal, setActiveOptIdForModal] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [imageForVariant, setImageForVariant] = useState<Set<string>>(new Set([]));

    // --- LOGIC OPTIONS ---
    const handleAddOptionRow = () => {
        const newId = Date.now().toString();
        setOptions([...options, { id: newId, name: "", values: [""], isEditing: true }]);
    };

    const deleteOption = (id: string) => {
        const filtered = options.filter((o) => o.id !== id);
        setOptions(filtered);
        if (groupBy === options.find((o) => o.id === id)?.name && filtered.length > 0) {
            setGroupBy(filtered[0].name);
        }
    };

    const updateOptionValue = (optId: string, valIndex: number, newValue: string) => {
        setOptions((prev) =>
            prev.map((opt) => {
                if (opt.id === optId) {
                    const newVals = [...opt.values];
                    newVals[valIndex] = newValue;
                    return { ...opt, values: newVals };
                }
                return opt;
            }),
        );
    };

    // --- LOGIC TÍNH TOÁN CARTESIAN PRODUCT BẰNG USEMEMO (KHÔNG GÂY LỖI RENDER) ---
    const finalVariants: VariantResult[] = useMemo(() => {
        const validOptions = options.filter((o) => o.name && o.values.some((v) => v.trim() !== ""));
        if (validOptions.length === 0) return [];

        const generate = (index: number, currentName: string): string[] => {
            if (index === validOptions.length) return [currentName];
            return validOptions[index].values
                .filter((v) => v.trim() !== "")
                .flatMap((val) => generate(index + 1, currentName ? `${currentName} / ${val}` : val));
        };

        const combos = generate(0, "");

        return combos.map((name) => {
            const custom = variantsCustomData[name] || {};
            return {
                id: autoId,
                name,
                url: custom.url || "",
                price: custom.price || 0,
                available: custom.available || 0,
            };
        });
    }, [options, variantsCustomData, autoId]);

    // --- ACTIONS ---
    const updateVariantData = (variantName: string, field: keyof VariantResult, value: string | number) => {
        setVariantsCustomData((prev) => ({
            ...prev,
            [variantName]: {
                ...prev[variantName],
                [field]: value,
            },
        }));
    };

    const handleBulkPrice = (groupVal: string, price: number) => {
        const targets = finalVariants.filter((v) => v.name.split(" / ").includes(groupVal));
        const updates: Record<string, Partial<VariantResult>> = {};
        targets.forEach((t) => {
            updates[t.name] = { ...variantsCustomData[t.name], price };
        });
        setVariantsCustomData((prev) => ({ ...prev, ...updates }));
    };

    // --- LOGIC TABLE & GROUPING ---

    const currentGroupValues = useMemo(() => {
        const target = options.find((o) => o.name.toLowerCase() === groupBy.toLowerCase());
        return target ? target.values.filter((v) => v.trim() !== "") : [];
    }, [options, groupBy]);

    const toggleGroup = (val: string) => {
        setExpandedGroups((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));
    };

    const confirmCreateNewOption = () => {
        if (activeOptIdForModal && newOptionInputValue.trim()) {
            setOptions((prev) =>
                prev.map((o) => (o.id === activeOptIdForModal ? { ...o, name: newOptionInputValue.trim() } : o)),
            );
            setIsModalOpen(false);
            setNewOptionInputValue("");
            setSearchQuery("");
        }
    };

    // --- LOGIC MODAL ---
    const handleOpenModal = (optId: string, initialValue: string) => {
        setActiveOptIdForModal(optId);
        setNewOptionInputValue(initialValue);
        setIsModalOpen(true);
    };

    // Logic loaded variants to form
    useEffect(() => {
        onChange(JSON.stringify(finalVariants));
    }, [onChange, finalVariants]);

    const displayPrice = (value: number) => {
        if (!value) return "";
        // Xóa tất cả ký tự không phải số
        // const number = value.replace(/\D/g, "");
        // Format số
        return new Intl.NumberFormat("vi-VN").format(Number(value));
    };

    // console.log(finalVariants);

    return (
        <div className="">
            {/* <input type="hidden" onChange={() => field.onChange(JSON.stringify(finalVariants))} /> */}
            {/* --- PHẦN 1: QUẢN LÝ OPTIONS --- */}
            <div className="space-y-4">
                {options.map((option) => (
                    <Card key={option.id} className="overflow-hidden py-2">
                        {!option.isEditing ? (
                            <div
                                className="px-4 py-2 flex items-center justify-between cursor-pointer group"
                                onClick={() =>
                                    setOptions((prev) =>
                                        prev.map((o) => (o.id === option.id ? { ...o, isEditing: true } : o)),
                                    )
                                }
                            >
                                <div className="flex items-start gap-4">
                                    <div>
                                        <p className="font-medium">{option.name || "Unnamed Option"}</p>
                                        <div className="flex flex-wrap gap-2 mt-3">
                                            {option.values.map(
                                                (v, i) =>
                                                    v && (
                                                        <Badge
                                                            key={i}
                                                            variant="secondary"
                                                            className="bg-zinc-200 dark:bg-zinc-800 px-3"
                                                        >
                                                            {v}
                                                        </Badge>
                                                    ),
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        className="opacity-0 group-hover:opacity-100"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteOption(option.id);
                                        }}
                                    >
                                        <Trash2 size={18} />
                                    </Button>
                                    <ChevronsUpDown size={18} className="text-gray-300" />
                                </div>
                            </div>
                        ) : (
                            <CardContent className="space-y-3">
                                <FieldGroup>
                                    <Field>
                                        <FieldLabel htmlFor="attribute-name">Tên thuộc tính</FieldLabel>
                                        <div className="flex items-center gap-3">
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        id="attribute-name"
                                                        type="button"
                                                        variant="outline"
                                                        className={cn(
                                                            "w-full justify-between font-normal px-2",
                                                            !option.name && "text-muted-foreground",
                                                        )}
                                                    >
                                                        {option.name || "Select or search option..."}
                                                        <ChevronsUpDown size={14} />
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="p-0 w-full" align="start">
                                                    <Command>
                                                        <CommandInput
                                                            placeholder="Search..."
                                                            onValueChange={setSearchQuery}
                                                        />
                                                        <CommandList>
                                                            <CommandEmpty className="p-1">
                                                                <Button
                                                                    variant="ghost"
                                                                    className="w-full justify-start text-blue-600 text-sm pl-2"
                                                                    onClick={() =>
                                                                        handleOpenModal(option.id, searchQuery)
                                                                    }
                                                                >
                                                                    Create &quot;
                                                                    {searchQuery}&quot;
                                                                </Button>
                                                            </CommandEmpty>
                                                            <CommandGroup>
                                                                {SUGGESTED_NAMES.map((name) => (
                                                                    <CommandItem
                                                                        key={name}
                                                                        onSelect={() => {
                                                                            setOptions((prev) =>
                                                                                prev.map((o) =>
                                                                                    o.id === option.id
                                                                                        ? { ...o, name }
                                                                                        : o,
                                                                                ),
                                                                            );
                                                                            setSearchQuery("");
                                                                        }}
                                                                    >
                                                                        <Check
                                                                            className={cn(
                                                                                "mr-2 h-4 w-4",
                                                                                option.name === name
                                                                                    ? "opacity-100"
                                                                                    : "opacity-0",
                                                                            )}
                                                                        />
                                                                        {name}
                                                                    </CommandItem>
                                                                ))}
                                                            </CommandGroup>
                                                        </CommandList>
                                                    </Command>
                                                </PopoverContent>
                                            </Popover>
                                        </div>
                                    </Field>
                                </FieldGroup>

                                <FieldGroup className="gap-3">
                                    <label className="">Giá trị thuộc tính</label>
                                    {option.values.map((val, idx) => (
                                        <Field key={idx} orientation="horizontal">
                                            <Input
                                                value={val}
                                                onChange={(e) => updateOptionValue(option.id, idx, e.target.value)}
                                                placeholder="Giá trị"
                                            />
                                            <Button
                                                type="button"
                                                onClick={() =>
                                                    setOptions((prev) =>
                                                        prev.map((o) =>
                                                            o.id === option.id
                                                                ? {
                                                                      ...o,
                                                                      values: o.values.filter((_, i) => i !== idx),
                                                                  }
                                                                : o,
                                                        ),
                                                    )
                                                }
                                                className="text-gray-400"
                                            >
                                                <Trash2 size={16} />
                                            </Button>
                                        </Field>
                                    ))}
                                    <Button
                                        type="button"
                                        size={"sm"}
                                        onClick={() =>
                                            setOptions((prev) =>
                                                prev.map((o) =>
                                                    o.id === option.id ? { ...o, values: [...o.values, ""] } : o,
                                                ),
                                            )
                                        }
                                    >
                                        + Thêm thuộc tính mới
                                    </Button>
                                </FieldGroup>

                                <div className="flex justify-between items-center pt-5 border-t mt-4">
                                    <Button
                                        type="button"
                                        size={"sm"}
                                        className="text-red-500 border-red-100 hover:bg-red-50"
                                        onClick={() => deleteOption(option.id)}
                                    >
                                        Delete
                                    </Button>
                                    <Button
                                        type="button"
                                        size={"sm"}
                                        className="from-green-600 to-green-600 text-white!"
                                        onClick={() =>
                                            setOptions((prev) =>
                                                prev.map((o) => (o.id === option.id ? { ...o, isEditing: false } : o)),
                                            )
                                        }
                                    >
                                        Done
                                    </Button>
                                </div>
                            </CardContent>
                        )}
                    </Card>
                ))}
                <Button type="button" size={"sm"} onClick={handleAddOptionRow}>
                    <MdAdd size={16} /> Thêm biến thể mới
                </Button>
            </div>

            {/* --- PHẦN 2: BẢNG VARIANT (XUẤT HIỆN KHI CÓ DATA) --- */}
            {finalVariants.length > 0 && (
                <div className="space-y-4 pt-6 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex items-center justify-between flex-wrap">
                        <Field orientation="horizontal" className="max-w-56 w-full ">
                            <FieldLabel className="text-xs max-w-18 text-nowrap">Nhóm theo</FieldLabel>
                            <Select value={groupBy} onValueChange={setGroupBy}>
                                <SelectTrigger className="w-20 max-h-8">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent position="popper">
                                    {options
                                        .filter((o) => o.name)
                                        .map((opt) => (
                                            <SelectItem key={opt.id} value={opt.name}>
                                                {opt.name}
                                            </SelectItem>
                                        ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <div className="flex  gap-2">
                            <Button type="button">
                                <LuSearch size={14} />
                            </Button>
                            <Button type="button">
                                <LuListFilter size={14} />
                            </Button>
                        </div>
                    </div>

                    <div className="border rounded overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent border-b border-gray-100">
                                    <TableHead className="w-12 px-4">
                                        <Checkbox />
                                    </TableHead>
                                    <TableHead className="text-xs">Biến thể</TableHead>
                                    <TableHead className="text-xs">Giá trị</TableHead>
                                    <TableHead className="text-xs">Có sẵn</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {currentGroupValues.map((gVal) => {
                                    const isEx = expandedGroups.includes(gVal);
                                    const subs = finalVariants.filter((v) => v.name.split(" / ").includes(gVal));
                                    return (
                                        <React.Fragment key={gVal}>
                                            {/* Dòng cha */}
                                            <TableRow
                                                className={cn(
                                                    "transition-colors",
                                                    // isExpanded ? "bg-white" : "hover:bg-gray-50/30",
                                                )}
                                            >
                                                <TableCell className="px-4">
                                                    <Checkbox />
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-3 py-1">
                                                        {subs[0]?.url ? (
                                                            <Image
                                                                width={60}
                                                                height={60}
                                                                src={subs[0].url}
                                                                className="w-15 h-15 object-cover"
                                                                alt="img"
                                                            />
                                                        ) : (
                                                            <div className="w-15 h-15 border rounded-lg flex items-center justify-center text-blue-500/70 shadow-inner">
                                                                <MdImage size={20} />
                                                            </div>
                                                        )}

                                                        <div className="space-y-0.5">
                                                            <div className="text-sm font-semibold">{gVal}</div>
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleGroup(gVal)}
                                                                className="text-[11px] font-medium flex items-center"
                                                            >
                                                                {subs.length} Biến thể{" "}
                                                                {isEx ? (
                                                                    <ChevronUp size={12} className="ml-1" />
                                                                ) : (
                                                                    <ChevronDown size={12} className="ml-1" />
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <InputGroup>
                                                        <InputGroupInput
                                                            onChange={(e) =>
                                                                handleBulkPrice(gVal, parseFloat(e.target.value) || 0)
                                                            }
                                                            id="price"
                                                            placeholder="Apply to all"
                                                            type="number"
                                                            min={0}
                                                        />
                                                        <InputGroupAddon>
                                                            <InputGroupText>đ</InputGroupText>
                                                        </InputGroupAddon>
                                                    </InputGroup>
                                                    {/* <Input
                                                        type="number"
                                                        placeholder="Apply to all"
                                                        className="h-8 w-28 border-dashed text-xs"
                                                        onChange={(e) =>
                                                            handleBulkPrice(gVal, parseFloat(e.target.value) || 0)
                                                        }
                                                        // value={gVal}
                                                    /> */}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex">
                                                        <Input disabled className="w-20 h-10 text-right " />
                                                    </div>
                                                </TableCell>
                                            </TableRow>

                                            {/* Dòng con khi Expand */}
                                            {isEx &&
                                                subs.map((v, sIdx) => (
                                                    <TableRow key={sIdx}>
                                                        <TableCell className="pl-10 px-4">
                                                            <Checkbox />
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-3 pl-8 py-1">
                                                                <ControlImage
                                                                    selectTypeImage={SelectTypeImageEnum.ONLY}
                                                                    updateValueForData={updateVariantData}
                                                                    variantsForData={v.name}
                                                                    resourceImages={resourceImages}
                                                                    imageState={imageForVariant}
                                                                    setImagesState={setImageForVariant}
                                                                >
                                                                    {v?.url ? (
                                                                        <Image
                                                                            width={40}
                                                                            height={40}
                                                                            src={v.url}
                                                                            className="w-10 h-10 object-cover"
                                                                            alt="img"
                                                                        />
                                                                    ) : (
                                                                        <div className="w-15 h-15 border rounded-lg flex items-center justify-center text-blue-500/70 shadow-inner">
                                                                            <MdImage size={20} />
                                                                        </div>
                                                                    )}
                                                                </ControlImage>

                                                                <div className="text-xs font-medium">{v.name}</div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <InputGroup>
                                                                <InputGroupInput
                                                                    onChange={(e) =>
                                                                        updateVariantData(
                                                                            v.name,
                                                                            "price",
                                                                            parseFloat(e.target.value) || 0,
                                                                        )
                                                                    }
                                                                    id="price"
                                                                    value={Number(v.price!)}
                                                                    type="number"
                                                                    min={0}
                                                                />
                                                                <InputGroupAddon>
                                                                    <InputGroupText>đ</InputGroupText>
                                                                </InputGroupAddon>
                                                                <InputGroupAddon align="inline-end">
                                                                    {displayPrice(v.price!)}
                                                                </InputGroupAddon>
                                                            </InputGroup>
                                                            {/* <Input
                                                                value={v.price}
                                                                type="number"
                                                                className="h-8 w-28"
                                                                onChange={(e) =>
                                                                    updateVariantData(
                                                                        v.name,
                                                                        "price",
                                                                        parseFloat(e.target.value) || 0,
                                                                    )
                                                                }
                                                                min={0}
                                                            /> */}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex">
                                                                <Input
                                                                    value={v.available}
                                                                    type="number"
                                                                    onChange={(e) =>
                                                                        updateVariantData(
                                                                            v.name,
                                                                            "available",
                                                                            parseInt(e.target.value) || 0,
                                                                        )
                                                                    }
                                                                    min={0}
                                                                    className="w-20 h-9 text-right"
                                                                />
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                        </React.Fragment>
                                    );
                                })}
                            </TableBody>
                        </Table>
                        <div className="p-2 text-center border-t">
                            <span className="text-xs">Tổng số lượng hàng tồn kho tại cửa hàng: 0 sản phẩm</span>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL DIALOG --- */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-106.25 rounded-xl">
                    <DialogHeader>
                        <DialogTitle>Tạo mới thuộc tính</DialogTitle>
                    </DialogHeader>
                    <div className="py-4 space-y-2">
                        <label className="text-sm font-medium text-gray-600">Tên thuộc tính</label>
                        <Input
                            value={newOptionInputValue}
                            onChange={(e) => setNewOptionInputValue(e.target.value)}
                            placeholder="e.g. Material..."
                            autoFocus
                            className="h-11 shadow-sm"
                        />
                    </div>
                    <DialogFooter>
                        <Button onClick={() => setIsModalOpen(false)}>Hủy</Button>
                        <Button
                            disabled={newOptionInputValue.length === 0}
                            className="from-green-600 to-green-600"
                            onClick={confirmCreateNewOption}
                        >
                            Tạo mới
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default VariantManager;
