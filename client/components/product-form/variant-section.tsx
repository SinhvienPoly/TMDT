"use client";

// components/product-variant/VariantsSection.tsx
//
// Chịu trách nhiệm cho toàn bộ phần "Bảng biến thể": tự sinh lại tổ hợp mỗi khi
// options đổi, áp giá/tồn kho hàng loạt, chỉnh sku/giá/tồn kho/bật-bán, và ảnh
// cho từng biến thể. Không đụng tới options — chỉ đọc (useWatch) để tính tổ hợp.

import { useFieldArray, useFormContext, useWatch, type Control, type UseFormRegister } from "react-hook-form";
import { RefreshCw, X, ImagePlus, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import type { FormValues } from "./variant-type";
import {
    buildVariantsFromOptions,
    comboKey,
    guessSwatch,
    MAX_IMAGE_SIZE_MB,
    ACCEPTED_IMAGE_TYPES,
    readFileAsDataUrl,
} from "./variant-type";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Input } from "../ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../ui/input-group";
import { NumericFormat } from "react-number-format";

interface VariantsSectionProps {
    /**
     * Hàm upload ảnh thật (S3, Cloudinary, UploadThing...), trả về URL công khai.
     * Không truyền thì tự dùng data URL để xem trước tạm — schema sẽ báo lỗi vì
     * data URL không được chấp nhận khi lưu thật, nhắc gắn upload thật trước khi ship.
     */
    onUploadImage?: (file: File, variantId: string) => Promise<string>;
}

export default function VariantsSection({ onUploadImage }: VariantsSectionProps) {
    const {
        control,
        register,
        getValues,
        setValue,
        trigger,
        formState: { errors },
    } = useFormContext<FormValues>();

    const variantsArray = useFieldArray({ control, name: "variants" });
    const watchedOptions = useWatch({ control, name: "options" });
    const watchedBasePrice = useWatch({ control, name: "price" });

    const [bulkPrice, setBulkPrice] = useState("");
    const [bulkSalePrice, setBulkSalePrice] = useState("");
    const [bulkStock, setBulkStock] = useState("");
    const [uploadingIds, setUploadingIds] = useState<Set<string>>(new Set());
    const [imageErrors, setImageErrors] = useState<Record<string, string>>({});

    // Tự đồng bộ bảng biến thể mỗi khi thuộc tính (tên/giá trị) thay đổi
    useEffect(() => {
        const current = getValues("variants");
        const next = buildVariantsFromOptions(watchedOptions ?? [], watchedBasePrice ?? 0, current);
        const same =
            current.length === next.length && current.every((v, i) => comboKey(v.combo) === comboKey(next[i].combo));
        if (!same) {
            variantsArray.replace(next);
            trigger();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(watchedOptions), watchedBasePrice]);

    function applyBulk() {
        const current = getValues("variants");
        const next = current.map((v) => ({
            ...v,
            price: bulkPrice !== "" ? bulkPrice : v.price.toString(),
            salePrice: bulkSalePrice !== "" ? bulkSalePrice : v.salePrice?.toString(),
            stockQuantity: bulkStock !== "" ? Number(bulkStock) : v.stockQuantity,
        }));
        variantsArray.replace(next as never);
        trigger("variants");
    }

    async function handleImageSelect(index: number, variantId: string, file: File) {
        setImageErrors((prev) => {
            const next = { ...prev };
            delete next[variantId];
            return next;
        });

        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
            setImageErrors((prev) => ({ ...prev, [variantId]: "Chỉ chấp nhận ảnh JPEG, PNG, WebP hoặc GIF." }));
            return;
        }
        if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
            setImageErrors((prev) => ({ ...prev, [variantId]: `Ảnh vượt quá ${MAX_IMAGE_SIZE_MB}MB.` }));
            return;
        }

        setUploadingIds((prev) => new Set(prev).add(variantId));
        try {
            const url = onUploadImage ? await onUploadImage(file, variantId) : await readFileAsDataUrl(file);
            setValue(`variants.${index}.imageUrl`, url, { shouldValidate: true, shouldDirty: true });
        } catch {
            setImageErrors((prev) => ({ ...prev, [variantId]: "Tải ảnh thất bại, thử lại." }));
        } finally {
            setUploadingIds((prev) => {
                const next = new Set(prev);
                next.delete(variantId);
                return next;
            });
        }
    }

    function handleImageRemove(index: number, variantId: string) {
        setValue(`variants.${index}.imageUrl`, undefined, { shouldValidate: true, shouldDirty: true });
        setImageErrors((prev) => {
            const next = { ...prev };
            delete next[variantId];
            return next;
        });
    }

    if (variantsArray.fields.length === 0) {
        return (
            <div className="rounded-lg border border-dashed border-[#242220]/20 px-5 py-10 text-center text-sm">
                Thêm ít nhất một thuộc tính và giá trị để xem trước bảng biến thể.
            </div>
        );
    }

    return (
        <>
            {/* bulk edit */}
            <div className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border  px-5 py-4">
                <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide ">Áp giá hàng loạt</label>
                    <InputGroup className="w-48">
                        <NumericFormat
                            value={bulkPrice}
                            onChange={(e) => setBulkPrice(e.target.value)}
                            customInput={InputGroupInput}
                            thousandSeparator
                        />
                        <InputGroupAddon>
                            <InputGroupText>đ</InputGroupText>
                        </InputGroupAddon>
                    </InputGroup>
                </div>
                <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide ">
                        Áp giá bán ra hàng loạt
                    </label>
                    <InputGroup className="w-48">
                        <NumericFormat
                            value={bulkSalePrice}
                            onChange={(e) => setBulkSalePrice(e.target.value)}
                            customInput={InputGroupInput}
                            thousandSeparator
                        />
                        <InputGroupAddon>
                            <InputGroupText>đ</InputGroupText>
                        </InputGroupAddon>
                    </InputGroup>
                </div>
                <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide ">
                        Áp tồn kho hàng loạt
                    </label>
                    <Input
                        type="number"
                        placeholder="Số lượng"
                        className="w-32"
                        value={bulkStock}
                        onChange={(e) => setBulkStock(e.target.value)}
                    />
                </div>
                <button
                    type="button"
                    onClick={applyBulk}
                    className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors"
                >
                    <RefreshCw size={13} /> Áp dụng cho tất cả
                </button>
                <span className="ml-auto text-xs ">Để trống ô nào thì ô đó giữ nguyên giá trị hiện tại</span>
            </div>

            {/* table */}
            <div className="overflow-x-auto">
                <Table className="min-w-4xl text-sm">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Ảnh</TableHead>
                            <TableHead>Biến thể</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Giá (₫)</TableHead>
                            <TableHead>Giá bán ra (₫)</TableHead>
                            <TableHead>Tồn kho</TableHead>
                            <TableHead>Bán</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {variantsArray.fields.map((field, index) => {
                            const rowErrors = errors.variants?.[index];
                            return (
                                <VariantRow
                                    key={field.id}
                                    control={control}
                                    register={register}
                                    index={index}
                                    errors={{
                                        sku: rowErrors?.sku?.message,
                                        price: rowErrors?.price?.message,
                                        salePrice: rowErrors?.salePrice?.message,
                                        stockQuantity: rowErrors?.stockQuantity?.message,
                                        imageUrl: rowErrors?.imageUrl?.message,
                                    }}
                                    uploading={uploadingIds.has(field.id)}
                                    imageError={imageErrors[field.id]}
                                    onSelectImage={(file) => handleImageSelect(index, field.id, file)}
                                    onRemoveImage={() => handleImageRemove(index, field.id)}
                                />
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}

// ============================================================
// Sub-component: một dòng biến thể
// ============================================================

interface VariantRowProps {
    control: Control<FormValues>;
    register: UseFormRegister<FormValues>;
    index: number;
    errors?: { sku?: string; price?: string; salePrice?: string; stockQuantity?: string; imageUrl?: string };
    uploading: boolean;
    imageError?: string;
    onSelectImage: (file: File) => void;
    onRemoveImage: () => void;
}

function VariantRow({
    control,
    register,
    index,
    errors,
    uploading,
    imageError,
    onSelectImage,
    onRemoveImage,
}: VariantRowProps) {
    const variant = useWatch({ control, name: `variants.${index}` });
    if (!variant) return null;

    return (
        <TableRow className={variant.isActive ? "" : "opacity-40"}>
            <TableCell className="h-24 w-24 relative">
                <VariantImageCell
                    variantId={variant.id}
                    imageUrl={variant.imageUrl || null!}
                    uploading={uploading}
                    error={errors?.imageUrl ?? imageError}
                    onSelectFile={onSelectImage}
                    onRemove={onRemoveImage}
                />
            </TableCell>
            <TableCell className="h-24 w-36 relative">
                <div className="flex flex-wrap items-center gap-1.5">
                    {variant.combo.map((c, i) => {
                        const swatch = guessSwatch(c.value);

                        return (
                            <span
                                key={i}
                                className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs"
                            >
                                {swatch && (
                                    <span
                                        className="h-2.5 w-2.5 rounded-full border border-black/10"
                                        style={{ backgroundColor: swatch }}
                                    />
                                )}
                                {c.value}
                            </span>
                        );
                    })}
                </div>
            </TableCell>
            <TableCell className="h-24 relative w-24">
                <Input disabled {...register(`variants.${index}.sku`)} aria-invalid={!!errors?.sku} />
                {errors?.sku && <p className="mt-0.5 text-[11px] text-[#B54A3F] absolute bottom-0">{errors.sku}</p>}
            </TableCell>
            <TableCell className="h-24 relative w-56">
                <InputGroup>
                    <NumericFormat
                        value={variant.price}
                        {...register(`variants.${index}.price`)}
                        aria-invalid={!!errors?.price}
                        customInput={InputGroupInput}
                        thousandSeparator
                    />
                    <InputGroupAddon>
                        <InputGroupText>đ</InputGroupText>
                    </InputGroupAddon>
                </InputGroup>
                {errors?.price && <p className="mt-0.5 text-[11px] text-[#B54A3F] absolute bottom-0">{errors.price}</p>}
            </TableCell>
            <TableCell className="h-24 relative">
                <InputGroup>
                    <NumericFormat
                        value={variant.salePrice}
                        {...register(`variants.${index}.salePrice`)}
                        aria-invalid={!!errors?.salePrice}
                        customInput={InputGroupInput}
                        thousandSeparator
                    />
                    <InputGroupAddon>
                        <InputGroupText>đ</InputGroupText>
                    </InputGroupAddon>
                </InputGroup>
                {errors?.salePrice && (
                    <p className="mt-0.5 text-[11px] text-[#B54A3F] absolute bottom-0">{errors.salePrice}</p>
                )}
            </TableCell>
            <TableCell className="h-24 relative w-24">
                <Input
                    type="number"
                    {...register(`variants.${index}.stockQuantity`, { valueAsNumber: true })}
                    aria-invalid={!!errors?.stockQuantity}
                />
                {errors?.stockQuantity && (
                    <p className="mt-0.5 text-[11px] text-[#B54A3F] absolute bottom-0">{errors.stockQuantity}</p>
                )}
            </TableCell>
            <TableCell className="h-24 relative">
                <input
                    type="checkbox"
                    {...register(`variants.${index}.isActive`)}
                    className="h-4 w-4 accent-[#8A6A52]"
                />
            </TableCell>
        </TableRow>
    );
}

// ============================================================
// Sub-component: ô ảnh cho từng biến thể
// ============================================================

interface VariantImageCellProps {
    variantId: string;
    imageUrl?: string;
    uploading: boolean;
    error?: string;
    onSelectFile: (file: File) => void;
    onRemove: () => void;
}

function VariantImageCell({ variantId, imageUrl, uploading, error, onSelectFile, onRemove }: VariantImageCellProps) {
    const inputId = `variant-image-${variantId}`;

    return (
        <div className="flex flex-col items-center gap-1">
            <div className="relative">
                <label
                    htmlFor={inputId}
                    className={`flex h-12 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-md border transition-colors ${
                        error ? "border-[#B54A3F]" : "border-[#242220]/15 hover:border-[#8A6A52]"
                    } ${imageUrl ? "bg-[#F7F5F0]" : "bg-white"}`}
                >
                    {uploading ? (
                        <Loader2 size={16} className="animate-spin text-[#8A6A52]" />
                    ) : imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- có thể là data URL tạm thời khi chưa gắn onUploadImage
                        <img src={imageUrl} alt="Ảnh biến thể" className="h-full w-full object-cover" />
                    ) : (
                        <ImagePlus size={16} className="text-[#242220]/30" />
                    )}
                </label>
                <input
                    id={inputId}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onSelectFile(file);
                        e.target.value = "";
                    }}
                />
                {imageUrl && !uploading && (
                    <button
                        type="button"
                        onClick={onRemove}
                        aria-label="Xóa ảnh"
                        className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#242220] text-white hover:bg-[#B54A3F]"
                    >
                        <X size={10} />
                    </button>
                )}
            </div>
            {error && <p className="max-w-16 text-center text-[10px] leading-tight text-[#B54A3F]">{error}</p>}
        </div>
    );
}
