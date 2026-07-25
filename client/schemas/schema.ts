import * as z from "zod/v3";

export const addProductFormSchema = z.object({
    title: z.string().min(3, "Tối thiểu 3 ký tự").max(100, "Tối đa 100 ký tự").trim(),
    description: z.string().refine((val) => {
        // Kiểm tra xem nội dung có trống không (Lexical mặc định trả về JSON string)
        try {
            const obj = JSON.parse(val);
            // Truy cập vào text của paragraph đầu tiên
            const firstText = obj.root.children[0]?.children[0]?.text;

            return firstText && firstText.trim().length > 0;
        } catch {
            return false;
        }
    }, "Nội dung không được để trống"),

    categories: z.string(),

    // Price - cost
    price: z.coerce.number(),
    cost: z.coerce.number(),

    // Inventory
    inventory: z.boolean(),
    quantity: z.number(),

    // Shipping
    shipping: z.boolean(),
    customs_information: z.string(),

    // Variants
    variants: z.string(),

    // Status
    status: z.enum(["draft", "published"], {
        message: "Vui lòng chọn trạng thái sản phẩm",
    }),
});

export type AddProductFormData = z.infer<typeof addProductFormSchema>;
