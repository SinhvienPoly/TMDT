"use client";

import { useState, useMemo } from "react";
import { UseFormSetValue } from "react-hook-form";
import { ChevronRight } from "lucide-react";
import { PiBracketsAngle } from "react-icons/pi";
import { LiaAngleLeftSolid } from "react-icons/lia";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Category } from "@/types/category";
import { AddProductFormData } from "@/schemas/schema";

const DATA: Category[] = [
    {
        id: "p1",
        label: "Pet Supplies",
        children: [
            {
                id: "c1",
                label: "Bird Supplies",
                children: [
                    { id: "sc1", label: "Bird Cages" },
                    { id: "sc2", label: "Bird Seeds" },
                ],
            },
            { id: "c2", label: "Pet Bowl Stands" },
        ],
    },
];

type CustomSelectExtendProps = {
    field: UseFormSetValue<AddProductFormData>;
};

const CustomSelectExtend = ({ field }: CustomSelectExtendProps) => {
    const [open, setOpen] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    // State lưu trữ node gốc của nhánh đã chọn
    const [selectedHierarchy, setSelectedHierarchy] = useState<Category | null>(null);
    const [navStack, setNavStack] = useState<Category[]>([]);

    // 1. Hàm dựng lại cấu trúc cây chỉ cho nhánh được chọn (Recursive)
    const buildNestedResult = (path: Category[]): Category => {
        const build = (index: number): Category => {
            const current = path[index];
            return {
                id: current.id,
                label: current.label,
                // Nếu còn phần tử tiếp theo trong path, nó chính là con duy nhất được giữ lại
                children: index < path.length - 1 ? [build(index + 1)] : undefined,
            };
        };
        return build(0);
    };

    // 2. Phẳng hóa dữ liệu để Search (nhưng vẫn giữ vết path)
    const allFlatItems = useMemo(() => {
        const flatten = (items: Category[], path: Category[] = []): { item: Category; path: Category[] }[] => {
            let result: { item: Category; path: Category[] }[] = [];
            items.forEach((cat) => {
                const currentPath = [...path, cat];
                result.push({ item: cat, path: currentPath });
                if (cat.children) result = result.concat(flatten(cat.children, currentPath));
            });
            return result;
        };
        return flatten(DATA);
    }, []);

    // 3. Chuỗi hiển thị Input
    const displayString = useMemo(() => {
        if (open) return searchValue;
        if (!selectedHierarchy) return "";

        // Tìm node sâu nhất để hiển thị tên
        let current = selectedHierarchy;
        let parentLabel = "";
        while (current.children && current.children.length > 0) {
            parentLabel = current.label;
            current = current.children[0];
        }
        return parentLabel ? `${current.label} - (${parentLabel})` : current.label;
    }, [selectedHierarchy, searchValue, open]);

    // 4. Lọc danh sách hiển thị
    const displayList = useMemo(() => {
        if (searchValue) {
            return allFlatItems.filter((e) => e.item.label.toLowerCase().includes(searchValue.toLowerCase()));
        }
        const currentLevel = navStack.length > 0 ? navStack[navStack.length - 1].children || [] : DATA;
        return currentLevel.map((item) => ({ item, path: [...navStack, item] }));
    }, [searchValue, navStack, allFlatItems]);

    const handleSelect = (entry: { item: Category; path: Category[] }) => {
        if (!searchValue && entry.item.children && entry.item.children.length > 0) {
            setNavStack(entry.path);
        } else {
            // Dựng lại cây lồng nhau (Nested) chỉ cho nhánh này
            const result = buildNestedResult(entry.path);
            setSelectedHierarchy(result);
            field("categories", JSON.stringify(result));

            // console.log("Kết quả lồng nhau gửi đi:", result);

            setOpen(false);
            setSearchValue("");
        }
    };

    return (
        <div className="w-full">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <div className="relative group">
                        <Input
                            {...field}
                            value={displayString}
                            onChange={(e) => {
                                setSearchValue(e.target.value);
                            }}
                            placeholder="Tìm kiếm danh mục..."
                            className=""
                        />
                        <PiBracketsAngle
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700 rotate-90"
                            size={16}
                        />
                    </div>
                </PopoverTrigger>

                <PopoverContent
                    className="w-(--radix-popover-trigger-width) gap-0 p-0 shadow-2xl rounded-2xl border-slate-100 overflow-hidden bg-white"
                    onOpenAutoFocus={(e) => e.preventDefault()}
                >
                    {!searchValue && (
                        <div className="p-4 bg-slate-50 border-b border-slate-300 flex items-center justify-between">
                            <div className="flex items-center w-full h-full gap-x-4">
                                {navStack.length > 0 && (
                                    <button
                                        onClick={() => setNavStack((p) => p.slice(0, -1))}
                                        className="flex items-center hover:bg-[#e2e2e2] cursor-pointer rounded p-2 text-gray-500 dark:text-gray-500  text-xs uppercase"
                                    >
                                        <LiaAngleLeftSolid size={12} />
                                        Quay lại
                                    </button>
                                )}
                                <h3 className="text-sm font-bold text-slate-800">
                                    {navStack.length > 0 ? navStack[navStack.length - 1].label : "Danh mục gốc"}
                                </h3>
                            </div>
                        </div>
                    )}

                    <div className="max-h-72 overflow-y-auto p-1">
                        {displayList.map((entry) => (
                            <div
                                key={entry.item.id}
                                onClick={() => handleSelect(entry)}
                                className="flex flex-col px-4 py-2 m-1 rounded-xl cursor-pointer hover:bg-slate-50 group"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-700 group-hover:text-blue-700">
                                        {entry.item.label}
                                    </span>
                                    {!searchValue && entry.item.children?.length ? (
                                        <ChevronRight size={16} className="text-slate-600" />
                                    ) : null}
                                </div>
                                {searchValue && entry.path.length > 1 && (
                                    <span className="text-[10px] text-slate-400 mt-1 italic">
                                        {entry.path.map((p) => p.label).join(" > ")}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </PopoverContent>
            </Popover>

            {/* Note */}
            <p className="text-xs text-primary/50 mt-1.5">
                Xác định thêm siêu trường dữ liệu để cải thiện tìm kiếm, bộ lọc và bán hàng đa kênh
            </p>

            {/* Debug: Xem Object lồng nhau */}
            {/* <div className="mt-8 p-4 bg-slate-900 rounded-xl overflow-x-auto shadow-inner">
                <p className="text-blue-400 text-[10px] font-mono mb-2 font-bold uppercase tracking-wider">
                    Object lồng nhau (Nested Category):
                </p>
                <pre className="text-white text-[11px] font-mono leading-relaxed">
                    {selectedHierarchy ? JSON.stringify(selectedHierarchy, null, 2) : "// Trống"}
                </pre>
            </div> */}
        </div>
    );
};

export default CustomSelectExtend;
