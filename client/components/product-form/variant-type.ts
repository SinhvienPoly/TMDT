// components/product-variant/product-variant.types.ts
//
// Types và các hàm thuần (không phụ thuộc React) dùng chung giữa các section.
// Tách riêng ra đây để: (1) dễ unit test độc lập với UI, (2) các section import
// đúng những gì cần mà không phải kéo theo toàn bộ component cha.

import type { ProductInputValues } from "@/schemas/product-schema";

// ============================================================
// Types — bám theo schema Zod (nguồn xác thực duy nhất)
// ============================================================

export type FormValues = ProductInputValues;
export type VariantOption = FormValues["options"][number];
export type ProductVariant = FormValues["variants"][number];
export type VariantCombo = ProductVariant["combo"][number];

export interface ValidationResult {
    isValid: boolean;
}

// ============================================================
// ID generator
// ============================================================

let idCounter = 0;
export const nextId = (): string => `id-${Date.now().toString(36)}-${(idCounter++).toString(36)}`;

// ============================================================
// Cartesian product + slug + swatch
// ============================================================

export function cartesian<T>(arrays: T[][]): T[][] {
    return arrays.reduce<T[][]>((acc, curr) => acc.flatMap((a) => curr.map((c) => [...a, c])), [[]]);
}

export function slugify(str: string): string {
    return str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

export const SWATCH_COLORS: Record<string, string> = {
    đỏ: "#DC4E3A",
    red: "#DC4E3A",
    "xanh dương": "#3A6EA5",
    xanh: "#3A6EA5",
    blue: "#3A6EA5",
    "xanh lá": "#4E8B5C",
    green: "#4E8B5C",
    vàng: "#D9A441",
    yellow: "#D9A441",
    đen: "#232323",
    black: "#232323",
    trắng: "#F4F1EA",
    white: "#F4F1EA",
    xám: "#8A8580",
    gray: "#8A8580",
    grey: "#8A8580",
    hồng: "#D98CA3",
    pink: "#D98CA3",
    cam: "#D97757",
    orange: "#D97757",
    tím: "#8C6FB0",
    purple: "#8C6FB0",
    nâu: "#7A5C3E",
    brown: "#7A5C3E",
};

export function guessSwatch(value: string): string | null {
    return SWATCH_COLORS[value.trim().toLowerCase()] ?? null;
}

export function comboKey(combo: VariantCombo[]): string {
    return combo.map((c) => c.value).join(" / ");
}

// ============================================================
// Sinh bảng biến thể (tổ hợp Descartes) từ danh sách thuộc tính,
// giữ lại sku/price/stock/imageUrl đã nhập nếu tổ hợp đó đã tồn tại trước đó.
// ============================================================

export function buildVariantsFromOptions(
    options: VariantOption[],
    basePrice: number,
    existing: ProductVariant[] = [],
): ProductVariant[] {
    if (options.length === 0 || options.some((o) => o.values.length === 0)) return [];

    const combos = cartesian(options.map((o) => o.values.map((v): VariantCombo => ({ option: o.name, value: v }))));

    const existingByKey = new Map(existing.map((v) => [comboKey(v.combo), v]));

    return combos.map((combo, i) => {
        const found = existingByKey.get(comboKey(combo));
        if (found) return { ...found, combo };
        return {
            id: nextId(),
            combo,
            sku: slugify(combo.map((c) => c.value).join("-")),
            price: basePrice,
            salePrice: null,
            priceAdjustment: 0,
            stockQuantity: 0,
            imageUrl: null,
            isActive: true,
            isDefault: false,
            sortOrder: i - 1 + 1,
            barcode: null,
        };
    });
}

// ============================================================
// Ảnh biến thể
// ============================================================

export const MAX_IMAGE_SIZE_MB = 5;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error ?? new Error("Không đọc được file."));
        reader.readAsDataURL(file);
    });
}

// ============================================================
// Giá trị mặc định
// ============================================================

export const DEFAULT_OPTIONS: VariantOption[] = [
    // { id: nextId(), name: "Màu sắc", values: ["Đen", "Trắng"] },
    // { id: nextId(), name: "Kích thước", values: ["S", "M", "L"] },
];
