import { parseCurrencyString } from "@/common/helpers";
import * as z from "zod/v3";

export const MAX_PRICE = 1_000_000_000; // 1 tỷ ₫
export const MAX_STOCK = 1_000_000;
const SKU_PATTERN = /^[a-zA-Z0-9._-]+$/;

// Zod Schema cho ô tiền tệ
const currencyNumberSchema = z.preprocess(
    parseCurrencyString,
    z
        .number({ invalid_type_error: "Vui lòng nhập số tiền hợp lệ" })
        .min(0, "Giá tiền không được là số âm")
        .max(MAX_PRICE, `Giá vượt ngưỡng cho phép (tối đa ${MAX_PRICE.toLocaleString("vi-VN")}₫)`),
);
// ============================================================
// Schema cấp toàn bộ payload (... + options + variants)
// ============================================================

export const variantComboSchema = z.object({
    option: z.string().trim().min(1, "Tên thuộc tính không được để trống"),
    value: z.string().trim().min(1, "Giá trị thuộc tính không được để trống"),
});

export const variantOptionSchema = z.object({
    id: z.string().min(1),
    name: z.string().trim().min(1, "Tên thuộc tính không được để trống").max(50, "Tên thuộc tính quá dài"),
    values: z
        .array(z.string().trim().min(1, "Giá trị không được để trống"))
        .min(1, "Thuộc tính phải có ít nhất một giá trị")
        .refine(
            (values) => new Set(values.map((v) => v.toLowerCase())).size === values.length,
            "Giá trị bị trùng lặp trong cùng một thuộc tính",
        ),
});

export const productVariantSchema = z
    .object({
        id: z.string().min(1),
        combo: z.array(variantComboSchema).min(1, "Biến thể phải có ít nhất một tổ hợp thuộc tính"),
        barcode: z.string().nullable(),

        sku: z
            .string()
            .trim()
            .min(1, "SKU không được để trống")
            .regex(SKU_PATTERN, "SKU chỉ được chứa chữ, số, dấu gạch ngang, gạch dưới hoặc dấu chấm")
            .max(64, "SKU quá dài"),
        price: currencyNumberSchema,
        salePrice: currencyNumberSchema.optional().nullable(),
        priceAdjustment: z.number(),
        stockQuantity: z
            .number()
            .int("Tồn kho phải là số nguyên")
            .min(0, "Tồn kho không được âm")
            .max(MAX_STOCK, `Tồn kho vượt ngưỡng cho phép (tối đa ${MAX_STOCK.toLocaleString("vi-VN")})`),
        isActive: z.boolean(),
        isDefault: z.boolean(),
        imageUrl: z
            .string()
            .trim()
            .url("Ảnh phải là một URL hợp lệ")
            .max(2048, "URL ảnh quá dài")
            .refine((url) => !url.startsWith("data:"), {
                message: "Ảnh chưa được upload lên storage — vui lòng upload trước khi lưu (không chấp nhận data URL).",
            })
            .optional()
            .nullable(),
        sortOrder: z.number(),
    })
    .superRefine((data, ctx) => {
        const { price, salePrice } = data;

        // So sánh giá bán khuyến mãi với giá gốc
        if (salePrice !== null && salePrice !== undefined) {
            if (salePrice > price) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: `Giá khuyến mãi không được lớn hơn giá gốc (${price.toLocaleString("vi-VN")}đ)`,
                    path: ["salePrice"], // Báo lỗi trực tiếp tại ô salePrice
                });
            }
        }
    });

export const productVariantExportSchema = z
    .object({
        // Thông tin cơ bản
        name: z.string().min(1, { message: "Tên sản phẩm không được bỏ trống" }),
        status: z.string(),
        condition: z.string(),
        barcode: z.string().nullable(),
        description: z.string(),
        shortDescription: z.string(),
        brand: z.string(),
        origin: z.string(),
        // Giá trị
        price: currencyNumberSchema,
        salePrice: currencyNumberSchema.nullable(),
        costPrice: currencyNumberSchema,
        saleStartAt: z.string().nullable(),
        saleEndAt: z.string().nullable(),
        specifications: z.string().optional().nullable(),
        // Kho
        stockQuantity: z.number().optional(),
        lowStockThreshold: z.number().optional(),
        allowBackorder: z.boolean().default(false),
        minPurchaseQty: z.number().optional(),
        maxPurchaseQty: z.number().optional(),
        // Số liệu
        weightGram: z.number().optional(),
        lengthCm: z.number().optional(),
        widthCm: z.number().optional(),
        heightCm: z.number().optional(),
        isBulky: z.boolean().optional(),
        requiresSpecialHandling: z.boolean(),
        // Seo
        metaTitle: z.string().optional().nullable(),
        metaDescription: z.string().optional().nullable(),
        tags: z.array(z.string()).optional(),
        isFeatured: z.boolean(),
        isNew: z.boolean(),
        // Biến thể
        options: z
            .array(variantOptionSchema)
            .refine((opts) => new Set(opts.map((o) => o.name.trim().toLowerCase())).size === opts.length, {
                message: "Tên thuộc tính bị trùng lặp",
            }),
        variants: z.array(productVariantSchema),
        // Quan hệ
        categoryId: z.number().optional().nullable().nullable(),
        shopLocationId: z.number().optional().nullable(),
    })
    .superRefine((data, ctx) => {
        const { price, salePrice, saleStartAt, saleEndAt, stockQuantity, lowStockThreshold } = data;

        const dateStartAt = new Date(saleStartAt!);
        const dateEndAt = new Date(saleEndAt!);

        // So sánh giá bán khuyến mãi với giá gốc
        if (salePrice !== null && salePrice !== undefined) {
            if (salePrice > price) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: `Giá khuyến mãi không được lớn hơn giá gốc (${price.toLocaleString("vi-VN")}đ)`,
                    path: ["salePrice"], // Báo lỗi trực tiếp tại ô salePrice
                });
            }
        }

        // Nếu có nhập salePrice thì kiểm tra logic ngày
        if (dateStartAt && dateEndAt) {
            if (dateEndAt <= dateStartAt) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Thời gian kết thúc phải sau thời gian bắt đầu",
                    path: ["saleEndAt"], // Báo lỗi ở ô saleEndAt
                });
            }
        }

        // Cảnh báo nếu chọn thời gian kết thúc trong quá khứ
        if (dateStartAt && dateEndAt < new Date()) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Thời gian kết thúc không được ở trong quá khứ",
                path: ["saleEndAt"],
            });
        }

        // Cảnh báo kho
        if (stockQuantity && lowStockThreshold) {
            if (lowStockThreshold >= stockQuantity) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Ngưỡng cảnh báo không được lớn hơn số lượng",
                    path: ["lowStockThreshold"],
                });
            }
        }
    })
    // Sản phẩm không có thuộc tính thì không được có biến thể "mồ côi"
    .refine((data) => data.options.length > 0 || data.variants.length === 0, {
        message: "Chưa có thuộc tính nào nhưng lại có biến thể — hãy thêm thuộc tính hoặc xóa hết biến thể",
        path: ["variants"],
    })
    // Đã có thuộc tính thì bắt buộc phải có ít nhất một biến thể tương ứng
    .refine((data) => data.options.length === 0 || data.variants.length > 0, {
        message: "Đã thêm thuộc tính thì cần có ít nhất một biến thể",
        path: ["variants"],
    })
    // Sản phẩm không có biến thể thì giá bán (basePrice) phải > 0 vì đó chính là giá bán thật
    .refine((data) => data.variants.length > 0 || data.price > 0, {
        message: "Sản phẩm không có biến thể cần có giá bán lớn hơn 0",
        path: ["price"],
    })
    // SKU không được trùng giữa các biến thể
    .refine(
        (data) => {
            const skus = data.variants.map((v) => v.sku.trim().toLowerCase());
            return new Set(skus).size === skus.length;
        },
        { message: "SKU bị trùng giữa các biến thể", path: ["variants"] },
    )
    // Nếu có biến thể thì phải có ít nhất một biến thể đang bật bán
    .refine((data) => data.variants.length === 0 || data.variants.some((v) => v.isActive), {
        message: "Cần bật bán ít nhất một biến thể",
        path: ["variants"],
    })
    // Biến thể đang bán thì giá phải > 0
    .refine((data) => data.variants.every((v) => !v.isActive || v.price > 0), {
        message: "Biến thể đang bán cần có giá lớn hơn 0",
        path: ["variants"],
    })
    // Số lượng tổ hợp phải khớp với cartesian product của options (chỉ áp dụng khi có thuộc tính)
    .refine(
        (data) => {
            if (data.options.length === 0) return true;
            const expectedCount = data.options.reduce((acc, o) => acc * o.values.length, 1);
            return data.variants.length === expectedCount;
        },
        { message: "Số lượng biến thể không khớp với tổ hợp thuộc tính", path: ["variants"] },
    );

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
    const variantErrors: Record<string, { sku?: string; price?: string; stock?: string; imageUrl?: string }> = {};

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

export type ProductInputValues = z.infer<typeof productVariantExportSchema>;
export type ProductVariantInputValues = z.infer<typeof productVariantSchema>;
