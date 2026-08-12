"use client";
import { FormProvider, SubmitHandler, useForm, useWatch } from "react-hook-form";
import { AlertCircle } from "lucide-react";

import { buildVariantsFromOptions, DEFAULT_OPTIONS } from "@/components/product-form/variant-type";
import { ProductInputValues, productVariantExportSchema } from "@/schemas/product-schema";
import VariantModeToggle from "@/components/product-form/toggle-variant";
import { CategoryEntity, ShopLocationEntity } from "@/generated/schemas";
import VariantsSection from "@/components/product-form/variant-section";
import OptionsSection from "@/components/product-form/option-section";
import BaseInfoForm from "@/components/product-form/base-info-form";
import { ProductCondition, ProductStatus } from "@/common/enums";
import BaseActive from "@/components/product-form/base-active";
import { Field, FieldGroup } from "@/components/ui/field";
import { ResourceApiResponse } from "@/lib/cloudinary";
import { zodResolver } from "@hookform/resolvers/zod";
import CardWapper from "@/components/card-wrapper";
import { AiOutlineLoading } from "react-icons/ai";
import { removeKeyDeep } from "@/common/helpers";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { createProduct } from "@/app/actions/product";

// ============================================================
// Types form — bám theo schema Zod, không định nghĩa lại thủ công
// ============================================================

export type FormValues = ProductInputValues;

// Cloudinary library

type ProductAddProps = {
    resourceImages?: ResourceApiResponse | null;
    categoriesData?: CategoryEntity[];
    shopLocationsData?: ShopLocationEntity[];
};

const ProductAdd = ({ resourceImages, categoriesData, shopLocationsData }: ProductAddProps) => {
    /* ----------------------- Form states -------------------------*/
    const form = useForm<FormValues>({
        resolver: zodResolver(productVariantExportSchema as never),
        defaultValues: {
            // ─── Bắt buộc ─────────────────────────────────────────────────────────
            name: "",
            price: 0,
            // ─── Tùy chọn ─────────────────────────────────────────────────────────
            barcode: null,
            brand: "",
            origin: "",
            status: ProductStatus.DRAFT,
            condition: ProductCondition.NEW,
            shortDescription: "",
            description: "",
            specifications: "",
            // ─── Giá ──────────────────────────────────────────────────────────────
            salePrice: null,
            costPrice: 0,
            saleStartAt: "",
            saleEndAt: "",
            // ─── Kho ──────────────────────────────────────────────────────────────
            stockQuantity: 0,
            lowStockThreshold: 0,
            allowBackorder: false,
            minPurchaseQty: 1,
            maxPurchaseQty: 100,
            // ─── Vật lý ───────────────────────────────────────────────────────────
            weightGram: 0,
            lengthCm: 0,
            widthCm: 0,
            heightCm: 0,
            isBulky: false,
            requiresSpecialHandling: false,
            // ─── SEO & Marketing ──────────────────────────────────────────────────
            metaTitle: "",
            metaDescription: "",
            tags: [],
            isFeatured: true,
            isNew: true,
            // ─── Quan hệ ──────────────────────────────────────────────────────────
            categoryId: null,
            shopLocationId: null,
            // ─── Biến thể ──────────────────────────────────────────────────────────
            options: DEFAULT_OPTIONS,
            variants: buildVariantsFromOptions(DEFAULT_OPTIONS, 0),
        },
    });
    const {
        control,

        formState: { errors, isValid },
    } = form;
    /* ----------------------- Form options -------------------------*/
    const watchedOptions = useWatch({ control, name: "options" }) ?? [];
    const watchedVariants = useWatch({ control: control, name: "variants" }) ?? [];
    const enabledCount = watchedVariants.filter((v) => v.isActive).length;
    const hasVariants = watchedOptions.length > 0;
    const totalStock = watchedVariants
        .filter((v) => v.isActive)
        .reduce((sum, v) => sum + (Number(v.stockQuantity) || 0), 0);
    const variantsRootMessage =
        (errors.variants as { message?: string; root?: { message?: string } } | undefined)?.root?.message ??
        (errors.variants as { message?: string } | undefined)?.message;

    const summary = [errors.name?.message, errors.price?.message, variantsRootMessage].filter((m): m is string =>
        Boolean(m),
    );

    // Lỗi cấp cao (refine tổng trên toàn mảng variants: trùng SKU, chưa bật bán, số tổ hợp lệch...)
    // react-hook-form gắn các lỗi này vào field array "variants" ở cấp root thay vì theo từng index.

    const onError = (errors: unknown) => {
        console.log("Validation Errors:", errors);
    };
    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        const { options, variants, ...lastestData } = data;

        console.log(process.env.API_URL);

        // try {
        //     await createProduct({
        //         ...lastestData,
        //         variants: variants.length > 0 ? removeKeyDeep(variants, "id") : [],
        //     });
        // } catch (error) {
        //     toast.error(`${error}`);
        // }
    };

    return (
        <FormProvider {...form}>
            <form id="form-add-product" onSubmit={form.handleSubmit(onSubmit, onError)}>
                <div className={cn("flex flex-wrap justify-start gap-x-4 gap-y-4")}>
                    <div className={cn("space-y-4", "flex-[2_2_480px]")}>
                        {/* ------------------ Thông tin cơ bản --------------------------------------------------------- */}
                        <BaseInfoForm
                            categoriesData={categoriesData || []}
                            resourceImages={resourceImages! || []}
                            shopLocationsData={shopLocationsData || []}
                        />
                        {/* ------------- Biến thể sản phẩm (ưu tiên) -------------*/}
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
                    </div>
                    {/* ------------------ Thông tin hoạt động cơ bản --------------------------------------------------------- */}
                    <div className={cn("", "flex-[1_1_240px]")}>
                        <BaseActive />
                    </div>
                </div>

                <div className="mt-4 flex justify-end">
                    <Button type="submit" form="form-add-product" className="w-24">
                        Lưu <AiOutlineLoading className="ml-2 animate-spin" />
                    </Button>
                </div>
            </form>
        </FormProvider>
    );
};

export default ProductAdd;
