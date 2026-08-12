"use client";

// components/product-variant/VariantModeToggle.tsx
//
// Công tắc bật/tắt "sản phẩm có biến thể hay không". Trạng thái không lưu ở
// một field riêng — nó được SUY RA từ options.length > 0, để không phát sinh
// thêm state có thể lệch với dữ liệu thật. Bật lên thì thêm 1 thuộc tính rỗng
// để người dùng bắt đầu điền; tắt đi thì xóa sạch options + variants.

import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import type { FormValues } from "./variant-type";
import { nextId } from "./variant-type";
import { Field, FieldContent, FieldDescription, FieldLabel } from "../ui/field";
import { Switch } from "../ui/switch";

export default function VariantModeToggle() {
    const { control, setValue } = useFormContext<FormValues>();
    const optionsArray = useFieldArray({ control, name: "options" });
    const variantsArray = useFieldArray({ control, name: "variants" });
    const options = useWatch({ control, name: "options" }) ?? [];
    const hasVariants = options.length > 0;

    function enableVariants() {
        optionsArray.append({ id: nextId(), name: "", values: [] });
    }

    function disableVariants() {
        optionsArray.replace([]);
        variantsArray.replace([]);
        setValue("stockQuantity", 0, { shouldValidate: true, shouldDirty: true });
    }

    return (
        <Field orientation="horizontal">
            <FieldContent>
                <FieldLabel htmlFor="switch-focus-mode">Sản phẩm có biến thể?</FieldLabel>
                <FieldDescription>
                    Bật nếu có nhiều lựa chọn như màu sắc, kích thước... Tắt nếu chỉ bán một phiên bản duy nhất.
                </FieldDescription>
            </FieldContent>
            <Switch
                onClick={() => (hasVariants ? disableVariants() : enableVariants())}
                aria-checked={hasVariants}
                id="switch-focus-mode"
            />
        </Field>
    );
}
