"use client";
/*-------------- Dynamic components ------------------------------------------*/
const FullOptionEditor = dynamic(
    () => import("@/components/editor/full-option-editor"), // Trỏ đúng đường dẫn của bạn
    { ssr: false, loading: () => <p>Đang tải trình soạn thảo...</p> },
);
/*-------------- React ------------------------------------------*/
import { Controller, useFormContext } from "react-hook-form";
import { NumericFormat } from "react-number-format";
import dynamic from "next/dynamic";
import { useState } from "react";
/*-------------- Components UI ------------------------------------------*/
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../ui/input-group";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { CategoryEntity, ShopLocationEntity } from "@/generated/schemas";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import RenderImageSelected from "../render-image-selected";
import { useResponsive } from "@/hooks/use-responsive";
import { ResourceApiResponse } from "@/lib/cloudinary";
import { FormValues } from "./variant-type";
import { SelectTypeImageEnum } from "@/types/image";
import CustomTooltip from "../custom-tooltip";
import { Separator } from "../ui/separator";
import ControlImage from "../control-image";
import { Checkbox } from "../ui/checkbox";
import CardWapper from "../card-wrapper";
import { BRAND } from "@/common/consts";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { cn } from "@/lib/utils";
/*-------------- Icon ------------------------------------------*/
import { AiOutlineInfoCircle } from "react-icons/ai";

type BaseInfoFormProps = {
    resourceImages?: ResourceApiResponse | null;
    categoriesData?: CategoryEntity[];
    shopLocationsData?: ShopLocationEntity[];
};

const BaseInfoForm = ({ categoriesData, resourceImages, shopLocationsData }: BaseInfoFormProps) => {
    /*-------------- Form state ------------------------------------------*/
    const form = useFormContext<FormValues>();
    /*-------------- Responsive state ------------------------------------------*/
    const breakpoints = useResponsive([426, 768]);
    /*-------------- States ------------------------------------------*/
    const [imagesSelected, setImagesSelected] = useState<Set<string>>(new Set([]));
    return (
        <>
            {/* ------------------ Thông tin cơ bản --------------------------------------------------------- */}
            <CardWapper>
                <FieldGroup>
                    {/* ------------- Tên sản phẩm -------------*/}
                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="name">Tiêu đề</FieldLabel>
                                <Input
                                    {...field}
                                    id="name"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Tên sản phẩm..."
                                    autoComplete="off"
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {/* ------------- Mô tả chi tiết -------------*/}
                    <Controller
                        name="description"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="description">Mô tả</FieldLabel>

                                <FullOptionEditor value={field.value!} onChange={field.onChange} />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {/* ------------- Mô tả ngắn -------------*/}
                    <Controller
                        name="shortDescription"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="shortDescription">Mô tả ngắn</FieldLabel>
                                <Input
                                    {...field}
                                    id="shortDescription"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Mô tả ngắn..."
                                    autoComplete="off"
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {/* ------------- Thương hiệu -------------*/}
                    <Controller
                        name="brand"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="brand">Thương hiệu</FieldLabel>
                                <Select {...field} onValueChange={field.onChange}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Chọn Thương hiệu sản phẩm" />
                                    </SelectTrigger>
                                    <SelectContent position="popper">
                                        <SelectGroup>
                                            {BRAND.map((item) => (
                                                <SelectItem key={item} value={item}>
                                                    {item}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {/* ------------- Nguồn gốc -------------*/}
                    <Controller
                        name="origin"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="origin">Xuất xứ</FieldLabel>
                                <Input
                                    {...field}
                                    id="origin"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Nhật bản..."
                                    autoComplete="off"
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {/* ------------- Ảnh sản phẩm -------------*/}
                    <Field id="images" data-invalid={"images"} className="relative">
                        <FieldLabel htmlFor="images">Phương tiện</FieldLabel>

                        <div
                            className={cn("grid grid-cols-6", "gap-4", {
                                "grid-cols-2": breakpoints === 0,
                                "grid-cols-4": breakpoints === 1,
                            })}
                        >
                            <RenderImageSelected data={imagesSelected} setState={setImagesSelected} />
                            <ControlImage
                                selectTypeImage={SelectTypeImageEnum.MULTIPLE}
                                imageState={imagesSelected}
                                setImagesState={setImagesSelected}
                                resourceImages={resourceImages}
                            >
                                <div
                                    className={cn(
                                        "flex justify-center items-center h-28",
                                        "border-dashed border-input border",
                                        "rounded-md",
                                        {
                                            "col-span-6": imagesSelected?.size === 0,
                                        },
                                    )}
                                >
                                    <Button type="button" size={"sm"}>
                                        Thêm ảnh
                                    </Button>
                                </div>
                            </ControlImage>
                        </div>
                    </Field>
                    {/* ------------- Thể loại/danh mục sản phẩm -------------*/}
                    <Controller
                        name="categoryId"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="categoryId">Thể loại</FieldLabel>
                                <Select {...field} value={field.value?.toString()}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="--Chọn danh mục--" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {categoriesData &&
                                                categoriesData?.map((item) => (
                                                    <SelectItem key={item.id} value={item.id.toString()}>
                                                        {item.name}
                                                    </SelectItem>
                                                ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>

                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                </FieldGroup>
            </CardWapper>
            {/* ------------------ Thông tin giá tiền --------------------------------------------------------- */}
            <CardWapper>
                <FieldGroup className="gap-y-4">
                    {/* ------------- Giá tiền gốc -------------*/}
                    <Controller
                        name="price"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="w-56">
                                <FieldLabel htmlFor="price">Giá tiền</FieldLabel>
                                <InputGroup>
                                    <NumericFormat
                                        id="price"
                                        {...field}
                                        customInput={InputGroupInput}
                                        thousandSeparator
                                    />
                                    <InputGroupAddon>
                                        <InputGroupText>đ</InputGroupText>
                                    </InputGroupAddon>
                                </InputGroup>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Separator />
                    <Accordion type="single" collapsible>
                        <AccordionItem value="item-1">
                            <AccordionTrigger className="pt-0 pb-2 text-xs text-gray-500">
                                Giá trị hiển thị bổ sung ?
                            </AccordionTrigger>
                            <AccordionContent className="max-h-100 h-auto overflow-y-auto space-y-4">
                                <div className="flex gap-x-6">
                                    {/* ------------- Giảm giá -------------*/}
                                    <Controller
                                        name="salePrice"
                                        control={form.control}
                                        render={({ field, fieldState }) => (
                                            <Field data-invalid={fieldState.invalid} className="w-56">
                                                <FieldLabel htmlFor="salePrice">Giá bán ra</FieldLabel>
                                                <InputGroup>
                                                    <NumericFormat
                                                        id="salePrice"
                                                        {...field}
                                                        customInput={InputGroupInput}
                                                        thousandSeparator
                                                    />
                                                    <InputGroupAddon>
                                                        <InputGroupText>đ</InputGroupText>
                                                    </InputGroupAddon>
                                                    <InputGroupAddon align="inline-end">
                                                        <CustomTooltip content="Đây là giá bán ra thị trường, bao gồm các phụ phí và khuyến mại. Thường được hiển thị bằng gạch ngang.">
                                                            <AiOutlineInfoCircle />
                                                        </CustomTooltip>
                                                    </InputGroupAddon>
                                                </InputGroup>
                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        )}
                                    />
                                    {/* ------------- Giá nhập hàng -------------*/}
                                    <Controller
                                        name="costPrice"
                                        control={form.control}
                                        render={({ field, fieldState }) => (
                                            <Field data-invalid={fieldState.invalid} className="w-56">
                                                <FieldLabel htmlFor="costPrice">Giá nhập hàng</FieldLabel>
                                                <InputGroup>
                                                    <NumericFormat
                                                        id="costPrice"
                                                        {...field}
                                                        customInput={InputGroupInput}
                                                        thousandSeparator
                                                    />
                                                    <InputGroupAddon align="inline-end">
                                                        <CustomTooltip content="Giá nhập hàng đầu vào.">
                                                            <AiOutlineInfoCircle />
                                                        </CustomTooltip>
                                                    </InputGroupAddon>
                                                </InputGroup>
                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        )}
                                    />
                                </div>

                                <div className="flex gap-x-6">
                                    {/* ------------- Ngày bắt đầu giảm giá -------------*/}
                                    <Controller
                                        name="saleStartAt"
                                        control={form.control}
                                        render={({ field, fieldState }) => (
                                            <Field data-invalid={fieldState.invalid} className="w-56">
                                                <FieldLabel htmlFor="saleStartAt">Ngày bắt đầu giảm giá</FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="saleStartAt"
                                                    aria-invalid={fieldState.invalid}
                                                    type="datetime-local"
                                                    lang="vi-VN"
                                                    value={field.value!}
                                                />
                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        )}
                                    />

                                    {/* ------------- Ngày kết thúc giảm giá -------------*/}
                                    <Controller
                                        name="saleEndAt"
                                        control={form.control}
                                        render={({ field, fieldState }) => (
                                            <Field data-invalid={fieldState.invalid} className="w-56">
                                                <FieldLabel htmlFor="saleEndAt">Ngày kết thúc giảm giá</FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="saleEndAt"
                                                    aria-invalid={fieldState.invalid}
                                                    type="datetime-local"
                                                    lang="vi-VN"
                                                    value={field.value!}
                                                />
                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        )}
                                    />
                                </div>
                                <Button
                                    type="button"
                                    size={"xs"}
                                    className="cursor-pointer"
                                    onClick={() => {
                                        form.resetField("saleStartAt");
                                        form.resetField("saleEndAt");
                                    }}
                                >
                                    Xóa giảm giá
                                </Button>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </FieldGroup>
            </CardWapper>
            {/* ------------------ Thông tin kho --------------------------------------------------------- */}
            <CardWapper>
                <FieldGroup className="gap-y-4">
                    {/* ------------- Cho phép mua khi hết hàng -------------*/}
                    <FieldLabel>Quản lý kho hàng</FieldLabel>
                    <Controller
                        name="allowBackorder"
                        control={form.control}
                        render={({ field, fieldState }) => {
                            return (
                                <Field data-invalid={fieldState.invalid} orientation={"horizontal"}>
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={(checked) => field.onChange(checked)}
                                        id="allowBackorder"
                                    />
                                    <Label htmlFor="allowBackorder">Cho phép đặt hàng khi hết hàng</Label>

                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            );
                        }}
                    />

                    <Table className="border rounded-md">
                        <TableCaption>Danh sách các địa chỉ shop của bạn.</TableCaption>
                        <TableHeader className="bg-zinc-100 dark:bg-zinc-800">
                            <TableRow>
                                <TableHead className="w-25">Cửa hàng</TableHead>

                                <TableHead className="text-right text-xs">Số lượng</TableHead>
                                <TableHead className="text-right text-xs">Báo thấp</TableHead>
                                <TableHead className="text-right text-xs">Mua tối thiểu</TableHead>
                                <TableHead className="text-right text-xs">Mua tối đa</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                {/* ------------- Lựa chọn cửa hàng -------------*/}
                                <TableCell className="font-medium">
                                    <Controller
                                        name="shopLocationId"
                                        control={form.control}
                                        render={({ field, fieldState }) => {
                                            return (
                                                <Field data-invalid={fieldState.invalid} orientation={"horizontal"}>
                                                    <select
                                                        {...field}
                                                        value={field.value || ""}
                                                        onChange={(e) => field.onChange(e.target.value)}
                                                        id="shopLocationId"
                                                    >
                                                        <option value={""}>-- Chọn cửa hàng --</option>
                                                        {shopLocationsData &&
                                                            shopLocationsData?.map((shop) => (
                                                                <option key={shop.id} value={shop.id}>
                                                                    {shop.name}
                                                                </option>
                                                            ))}
                                                    </select>
                                                </Field>
                                            );
                                        }}
                                    />
                                </TableCell>

                                {/* ------------- Số lượng -------------*/}
                                <TableCell className="text-right">
                                    <Controller
                                        name="stockQuantity"
                                        control={form.control}
                                        render={({ field, fieldState }) => {
                                            return (
                                                <Field data-invalid={fieldState.invalid} className="items-end">
                                                    <Input
                                                        id="stockQuantity"
                                                        {...field}
                                                        aria-invalid={fieldState.invalid}
                                                        placeholder="0"
                                                        className="w-26!"
                                                        type="number"
                                                        min={0}
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                    />
                                                    {fieldState.invalid && (
                                                        <FieldError
                                                            className="absolute bottom-3"
                                                            errors={[fieldState.error]}
                                                        />
                                                    )}
                                                </Field>
                                            );
                                        }}
                                    />
                                </TableCell>
                                {/* ------------- Ngưỡng cảnh báo -------------*/}

                                <TableCell className="text-right">
                                    <Controller
                                        name="lowStockThreshold"
                                        control={form.control}
                                        render={({ field, fieldState }) => {
                                            return (
                                                <Field data-invalid={fieldState.invalid} className="items-end">
                                                    <Input
                                                        id="lowStockThreshold"
                                                        {...field}
                                                        aria-invalid={fieldState.invalid}
                                                        placeholder="0"
                                                        className="w-26!"
                                                        type="number"
                                                        min={0}
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                    />
                                                    {fieldState.invalid && (
                                                        <FieldError
                                                            className="absolute bottom-3"
                                                            errors={[fieldState.error]}
                                                        />
                                                    )}
                                                </Field>
                                            );
                                        }}
                                    />
                                </TableCell>

                                {/* ------------- Ngưỡng mua tối thiểu -------------*/}
                                <TableCell className="text-right">
                                    <Controller
                                        name="minPurchaseQty"
                                        control={form.control}
                                        render={({ field, fieldState }) => {
                                            return (
                                                <Field data-invalid={fieldState.invalid} className="items-end">
                                                    <Input
                                                        id="minPurchaseQty"
                                                        {...field}
                                                        aria-invalid={fieldState.invalid}
                                                        className="w-26!"
                                                        type="number"
                                                        min={1}
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                    />
                                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                                </Field>
                                            );
                                        }}
                                    />
                                </TableCell>

                                {/* ------------- Ngưỡng mua tối đa -------------*/}
                                <TableCell className="text-right">
                                    <Controller
                                        name="maxPurchaseQty"
                                        control={form.control}
                                        render={({ field, fieldState }) => {
                                            return (
                                                <Field data-invalid={fieldState.invalid} className="items-end">
                                                    <Input
                                                        id="maxPurchaseQty"
                                                        {...field}
                                                        aria-invalid={fieldState.invalid}
                                                        className="w-26!"
                                                        type="number"
                                                        min={1}
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                    />
                                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                                </Field>
                                            );
                                        }}
                                    />
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </FieldGroup>
            </CardWapper>
            {/* ------------------ Thông số cơ bản --------------------------------------------------------- */}
            <CardWapper>
                {/* ------------- Vật lý vận chuyển & thông số kỹ thuật -------------*/}
                <FieldGroup>
                    <Field>
                        <FieldLabel> Vật lý vận chuyển & thông số kỹ thuật</FieldLabel>
                    </Field>
                    <Table className="border rounded-md">
                        {/* <TableCaption>Lựa chọn cho sản phẩm vật lý.</TableCaption> */}
                        <TableHeader className="bg-zinc-100 dark:bg-zinc-800">
                            <TableRow>
                                <TableHead className="text-xs">Trọng lượng (kg)</TableHead>

                                <TableHead className="text-xs">Chiều dài (cm)</TableHead>
                                <TableHead className="text-xs">Chiều rộng (cm)</TableHead>
                                <TableHead className="text-xs">Chiều cao (cm)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                {/* ------------- Trọng lượng (gram) -------------*/}
                                <TableCell className="text-right">
                                    <Controller
                                        name="weightGram"
                                        control={form.control}
                                        render={({ field, fieldState }) => {
                                            return (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <Input
                                                        {...field}
                                                        id="weightGram"
                                                        aria-invalid={fieldState.invalid}
                                                        className="w-26!"
                                                        type="number"
                                                        min={0}
                                                    />
                                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                                </Field>
                                            );
                                        }}
                                    />
                                </TableCell>
                                {/* ------------- Chiều dài (cm) -------------*/}
                                <TableCell className="text-right">
                                    <Controller
                                        name="lengthCm"
                                        control={form.control}
                                        render={({ field, fieldState }) => {
                                            return (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <Input
                                                        {...field}
                                                        id="lengthCm"
                                                        aria-invalid={fieldState.invalid}
                                                        className="w-26!"
                                                        type="number"
                                                        min={0}
                                                    />
                                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                                </Field>
                                            );
                                        }}
                                    />
                                </TableCell>
                                {/* ------------- Chiều rộng (cm) -------------*/}
                                <TableCell className="text-right">
                                    <Controller
                                        name="widthCm"
                                        control={form.control}
                                        render={({ field, fieldState }) => {
                                            return (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <Input
                                                        {...field}
                                                        id="widthCm"
                                                        aria-invalid={fieldState.invalid}
                                                        className="w-26!"
                                                        type="number"
                                                        min={0}
                                                    />
                                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                                </Field>
                                            );
                                        }}
                                    />
                                </TableCell>
                                <TableCell className="text-right">
                                    {/* ------------- Chiều cao (cm) -------------*/}
                                    <Controller
                                        name="heightCm"
                                        control={form.control}
                                        render={({ field, fieldState }) => {
                                            return (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <Input
                                                        {...field}
                                                        id="heightCm"
                                                        aria-invalid={fieldState.invalid}
                                                        className="w-26!"
                                                        type="number"
                                                        min={0}
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                    />
                                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                                </Field>
                                            );
                                        }}
                                    />
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                    {/* ------------- Hàng cồng kềnh -------------*/}
                    <Controller
                        name="isBulky"
                        control={form.control}
                        render={({ field, fieldState }) => {
                            return (
                                <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                                    <Checkbox
                                        onCheckedChange={(checked) => field.onChange(checked)}
                                        checked={field.value}
                                    />
                                    <Label htmlFor="isBulky">Hàng cồng kềnh</Label>
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            );
                        }}
                    />
                    {/* ------------- Hàng yêu cầu xử lý đặc biệt -------------*/}
                    <Controller
                        name="requiresSpecialHandling"
                        control={form.control}
                        render={({ field, fieldState }) => {
                            return (
                                <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                                    <Checkbox
                                        onCheckedChange={(checked) => field.onChange(checked)}
                                        checked={field.value}
                                    />
                                    <Label htmlFor="requiresSpecialHandling">Hàng yêu cầu xử lý đặc biệt</Label>
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            );
                        }}
                    />
                </FieldGroup>
            </CardWapper>
        </>
    );
};

export default BaseInfoForm;
