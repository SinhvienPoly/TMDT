"use client";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";

import {
  buildVariantsFromOptions,
  DEFAULT_OPTIONS,
} from "@/components/product-form/variant-type";
import {
  ProductInputValues,
  productVariantExportSchema,
} from "@/schemas/product-schema";
import ProductVariantBuilder from "@/components/product-form/product-variant-builder";
import { CategoryEntity, ShopLocationEntity } from "@/generated/schemas";
import BaseInfoForm from "@/components/product-form/base-info-form";
import { ProductCondition, ProductStatus } from "@/common/enums";
import BaseActive from "@/components/product-form/base-active";
import { ResourceApiResponse } from "@/lib/cloudinary";
import { zodResolver } from "@hookform/resolvers/zod";
import { AiOutlineLoading } from "react-icons/ai";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

const ProductAdd = ({
  resourceImages,
  categoriesData,
  shopLocationsData,
}: ProductAddProps) => {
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

  /* ----------------------- Form options -------------------------*/

  // Lỗi cấp cao (refine tổng trên toàn mảng variants: trùng SKU, chưa bật bán, số tổ hợp lệch...)
  // react-hook-form gắn các lỗi này vào field array "variants" ở cấp root thay vì theo từng index.

  const onError = (errors: unknown) => {
    console.log("Validation Errors:", errors);
  };
  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const { options, variants, ...lastestData } = data;

    console.log(data);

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
      <form
        id="form-add-product"
        onSubmit={form.handleSubmit(onSubmit, onError)}
      >
        <div className={cn("flex flex-wrap justify-start gap-x-4 gap-y-4")}>
          <div className={cn("space-y-4", "flex-[2_2_480px]")}>
            {/* ------------------ Thông tin cơ bản --------------------------------------------------------- */}
            <BaseInfoForm
              categoriesData={categoriesData}
              resourceImages={resourceImages!}
              shopLocationsData={shopLocationsData}
            />
            {/* ------------- Biến thể sản phẩm (ưu tiên) -------------*/}
            <ProductVariantBuilder />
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
