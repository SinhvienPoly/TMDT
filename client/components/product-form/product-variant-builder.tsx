import { useFormContext, useWatch } from "react-hook-form";
import { FormValues } from "./variant-type";
import CardWapper from "../card-wrapper";
import { Field, FieldGroup } from "../ui/field";
import VariantModeToggle from "./toggle-variant";
import { AlertCircle } from "lucide-react";
import OptionsSection from "./option-section";
import VariantsSection from "./variant-section";

const ProductVariantBuilder = () => {
  const form = useFormContext<FormValues>();

  const {
    control,

    formState: { errors, isValid },
  } = form;
  /* ----------------------- Form options -------------------------*/
  const watchedOptions = useWatch({ control, name: "options" }) ?? [];
  const watchedVariants =
    useWatch({ control: control, name: "variants" }) ?? [];
  const enabledCount = watchedVariants.filter((v) => v.isActive).length;
  const hasVariants = watchedOptions.length > 0;
  const totalStock = watchedVariants
    .filter((v) => v.isActive)
    .reduce((sum, v) => sum + (Number(v.stockQuantity) || 0), 0);
  const variantsRootMessage =
    (
      errors.variants as
        | { message?: string; root?: { message?: string } }
        | undefined
    )?.root?.message ??
    (errors.variants as { message?: string } | undefined)?.message;

  const summary = [
    errors.name?.message,
    errors.price?.message,
    variantsRootMessage,
  ].filter((m): m is string => Boolean(m));

  return (
    <CardWapper>
      <FieldGroup>
        <VariantModeToggle />
        <Field>
          {/* ------------- Biến thể sản phẩm thành phần -------------*/}

          {hasVariants && (
            <>
              <div className="text-right text-sm">
                <div>
                  {watchedVariants.length} biến thể · {enabledCount} đang bán
                </div>
                <div>Tổng tồn kho: {totalStock.toLocaleString("vi-VN")}</div>
                <div className="mt-1">
                  {isValid ? (
                    <span className="inline-flex items-center rounded-full bg-[#4E8B5C]/10 px-2 py-0.5 text-xs font-medium text-[#3D6E48]">
                      Dữ liệu hợp lệ
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[#B54A3F]/10 px-2 py-0.5 text-xs font-medium text-[#B54A3F]">
                      Còn lỗi cần sửa
                    </span>
                  )}
                </div>
              </div>
              {/* validation summary */}
              {summary.length > 0 && (
                <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-[#B54A3F]/30 bg-[#B54A3F]/5 px-4 py-3 text-sm text-[#8A342A]">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <ul className="list-inside list-disc space-y-0.5">
                    {summary.map((msg, i) => (
                      <li key={i}>{msg}</li>
                    ))}
                  </ul>
                </div>
              )}
              <OptionsSection />
              <VariantsSection />
            </>
          )}
        </Field>
      </FieldGroup>
    </CardWapper>
  );
};

export default ProductVariantBuilder;
