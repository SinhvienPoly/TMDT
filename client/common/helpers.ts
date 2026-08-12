import { z } from "zod";

export const parseFormattedNumber = (value: string | null | undefined): number | null => {
    if (!value) return 0;

    // Xóa tất cả dấu phẩy và khoảng trắng, giữ lại số và dấu chấm thập phân
    const cleanStr = value.replace(/,/g, "").trim();
    const result = Number(cleanStr);

    return isNaN(result) ? null : result;
};

// Helper chuyển chuỗi "100,000" hoặc number thành kiểu số number
export const parseCurrencyString = (val: unknown): number | null => {
    if (typeof val === "number") return val;
    if (typeof val === "string") {
        // Xóa tất cả dấu phẩy và khoảng trắng
        const cleanStr = val.replace(/,/g, "").trim();
        if (cleanStr === "") return null;
        const num = Number(cleanStr);
        return isNaN(num) ? null : num;
    }
    return null;
};

// ============================================================
// Helper: chuyển lỗi Zod thành format giống ValidationResult
// (optionErrors / variantErrors theo id) để tái sử dụng UI hiện có
// ============================================================

export interface FlattenedValidationErrors {
    formErrors: string[];
    optionErrors: Record<string, string>; // key = option.id
    variantErrors: Record<string, { sku?: string; price?: string; stock?: string; imageUrl?: string }>; // key = variant.id
}

export function flattenZodErrors(
    error: z.ZodError,
    input: { options: { id: string }[]; variants: { id: string }[] },
): FlattenedValidationErrors {
    const formErrors: string[] = [];
    const optionErrors: Record<string, string> = {};
    const variantErrors: Record<
        string,
        {
            sku?: string;
            price?: string;
            salePrice?: string;
            priceAdjustment?: string;
            stockQuantity?: string;
            imageUrl?: string;
        }
    > = {};

    for (const issue of error.issues) {
        const [field, index, subField] = issue.path as [string, number?, string?];

        if (field === "options" && typeof index === "number" && input.options[index]) {
            optionErrors[input.options[index].id] = issue.message;
            continue;
        }

        if (field === "variants" && typeof index === "number" && input.variants[index]) {
            const id = input.variants[index].id;
            variantErrors[id] = {
                ...variantErrors[id],
                ...(subField === "sku" ||
                subField === "price" ||
                subField === "salePrice" ||
                subField === "priceAdjustment" ||
                subField === "stockQuantity" ||
                subField === "imageUrl"
                    ? { [subField]: issue.message }
                    : {}),
            };
            continue;
        }

        // lỗi cấp cao hơn (refine tổng, productName, basePrice...) → gộp vào formErrors
        formErrors.push(issue.message);
    }

    return { formErrors, optionErrors, variantErrors };
}

// Type đệ quy loại bỏ key K ở mọi cấp
type DeepOmit<T, K extends string> =
    T extends Array<infer U>
        ? Array<DeepOmit<U, K>>
        : T extends object
          ? { [P in Exclude<keyof T, K>]: DeepOmit<T[P], K> }
          : T;

export function removeKeyDeep<T, K extends string>(data: T, keyToRemove: K): DeepOmit<T, K> {
    if (Array.isArray(data)) {
        return data.map((item) => removeKeyDeep(item, keyToRemove)) as never;
    } else if (data !== null && typeof data === "object") {
        const result = {};
        for (const key of Object.keys(data)) {
            if (key !== keyToRemove) {
                (result as never)[key] = removeKeyDeep((data as never)[key], keyToRemove);
            }
        }
        return result as never;
    }
    return data as never;
}
