"use client";
import dynamic from "next/dynamic";

const Editor = dynamic(() => import("@/components/editor/custom-editor"), {
    ssr: false,
    loading: () => <p className="text-center mt-10">Đang tải trình soạn thảo...</p>,
});

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { AiOutlineLoading, AiOutlineInfoCircle } from "react-icons/ai";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import CardWapper from "@/components/card-wrapper";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";

import { AddProductFormData, addProductFormSchema } from "@/schemas/schema";
import RenderImageSelected from "@/components/render-image-selected";
import CustomSelectExtend from "@/components/custom-select-extend";
import OnChangePlugin from "@/components/editor/onchange-plugin";
import type { ResourceApiResponse } from "@/lib/cloudinary";
import CustomTooltip from "@/components/custom-tooltip";
import { useResponsive } from "@/hooks/use-responsive";
import ControlImage from "@/components/control-image";
import { GOOGLE_PLACES_LOCATION } from "@/const";
import { Switch } from "@/components/ui/switch";
import Variants from "@/components/variants";
import { cn } from "@/lib/utils";
import { SelectTypeImageEnum } from "@/types/image";

// Cloudinary library

type ProductAddProps = {
    resourceImages: ResourceApiResponse | null;
};

const ProductAdd = ({ resourceImages }: ProductAddProps) => {
    const form = useForm<AddProductFormData>({
        resolver: zodResolver(addProductFormSchema),
        defaultValues: {
            title: "",
            description: "",
            categories: "",
            status: "draft",
            cost: 0,
            price: 0,
            inventory: false,
            quantity: 0,
            shipping: false,
            customs_information: "",
            variants: "",
        },
    });

    // State
    const [imagesSelected, setImagesSelected] = useState<Set<string>>(new Set([]));
    const [isInventory, setIsInventory] = useState<boolean>(false);
    const [isShipping, setIsShipping] = useState<boolean>(false);

    const breakpoints = useResponsive([426, 768]);

    // console.log("Main state ", imagesSelected);

    const displayPrice = (value: number) => {
        if (!value) return "";
        // Xóa tất cả ký tự không phải số
        // const number = value.replace(/\D/g, "");
        // Format số
        return new Intl.NumberFormat("vi-VN").format(Number(value));
    };

    const onSubmit = (data: z.infer<typeof addProductFormSchema>) => {
        console.log("Form Data:", data);
    };

    return (
        <div>
            <form id="form-add-product" onSubmit={form.handleSubmit(onSubmit)}>
                <div className={cn("flex flex-wrap justify-start gap-x-4 gap-y-4")}>
                    {/* Left Section */}
                    <div className={cn("space-y-4", "flex-[2_2_480px]")}>
                        <CardWapper>
                            <FieldGroup>
                                {/* Title */}
                                <Controller
                                    name="title"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="title">Tiêu đề</FieldLabel>
                                            <Input
                                                {...field}
                                                id="title"
                                                aria-invalid={fieldState.invalid}
                                                placeholder="Tên sản phẩm..."
                                                autoComplete="off"
                                            />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />

                                {/* Description editor */}
                                <Controller
                                    name="description"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="description">Mô tả</FieldLabel>
                                            <Editor resourceImages={resourceImages}>
                                                <OnChangePlugin
                                                    {...field}
                                                    onChange={(value) => {
                                                        field.onChange(value);
                                                    }}
                                                />
                                            </Editor>
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />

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

                                <Controller
                                    name="categories"
                                    control={form.control}
                                    render={({ fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="categories">Thể loại</FieldLabel>
                                            <CustomSelectExtend field={form.setValue} />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                            </FieldGroup>
                        </CardWapper>

                        {/* Price */}
                        <CardWapper>
                            <FieldGroup className="gap-y-4">
                                <Controller
                                    name="price"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid} className="w-56">
                                            <FieldLabel htmlFor="price">Giá trị</FieldLabel>
                                            <InputGroup>
                                                <InputGroupInput
                                                    {...field}
                                                    id="price"
                                                    aria-invalid={fieldState.invalid}
                                                    value={Number(field.value!)}
                                                    type="number"
                                                    min={0}
                                                />
                                                <InputGroupAddon>
                                                    <InputGroupText>đ</InputGroupText>
                                                </InputGroupAddon>
                                                <InputGroupAddon align="inline-end">
                                                    {displayPrice(field.value!)}
                                                </InputGroupAddon>
                                            </InputGroup>
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />

                                <Separator className="" />
                                {/* Additional display prices */}

                                <Accordion type="single" collapsible>
                                    <AccordionItem value="item-1">
                                        <AccordionTrigger className="pt-0 pb-2">Giá hiển thị bổ sung?</AccordionTrigger>
                                        <AccordionContent>
                                            <Controller
                                                name="cost"
                                                control={form.control}
                                                render={({ field, fieldState }) => (
                                                    <Field data-invalid={fieldState.invalid} className="w-56">
                                                        <FieldLabel htmlFor="cost">
                                                            Giá trị (lớn hơn giá trị gốc)
                                                        </FieldLabel>
                                                        <InputGroup>
                                                            <InputGroupInput
                                                                {...field}
                                                                id="cost"
                                                                aria-invalid={fieldState.invalid}
                                                                value={Number(field.value!)}
                                                                type="number"
                                                                min={0}
                                                            />
                                                            <InputGroupAddon>
                                                                <InputGroupText>đ</InputGroupText>
                                                            </InputGroupAddon>
                                                            <InputGroupAddon align="inline-end">
                                                                <CustomTooltip content="Để hiển thị mức giảm giá, hãy nhập giá trị cao hơn giá gốc. Thường được hiển thị bằng gạch ngang.">
                                                                    <AiOutlineInfoCircle />
                                                                </CustomTooltip>
                                                            </InputGroupAddon>
                                                        </InputGroup>
                                                        {fieldState.invalid && (
                                                            <FieldError errors={[fieldState.error]} />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </AccordionContent>
                                    </AccordionItem>
                                </Accordion>
                            </FieldGroup>
                        </CardWapper>

                        {/* Inventory */}
                        <CardWapper>
                            <FieldGroup className="gap-y-4">
                                <Controller
                                    name="inventory"
                                    control={form.control}
                                    render={({ field, fieldState }) => {
                                        return (
                                            <Field data-invalid={fieldState.invalid} orientation={"horizontal"}>
                                                <FieldLabel htmlFor="inventory">Hàng tồn kho</FieldLabel>
                                                <div className="flex items-center gap-x-1">
                                                    <span className="text-xs">Hàng tồn kho được theo dõi</span>

                                                    <Switch
                                                        onCheckedChange={(value) => {
                                                            field.onChange(value);
                                                            setIsInventory(value);
                                                        }}
                                                        id="inventory"
                                                        checked={field.value}
                                                    />
                                                </div>
                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        );
                                    }}
                                />

                                {isInventory && (
                                    <Table className="border rounded-md">
                                        <TableCaption>Danh sách các địa chỉ shop của bạn.</TableCaption>
                                        <TableHeader className="bg-zinc-100 dark:bg-zinc-800">
                                            <TableRow>
                                                <TableHead className="w-25">Cửa hàng</TableHead>

                                                <TableHead className="text-right">Số lượng</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell className="font-medium">Shop location</TableCell>

                                                <TableCell className="text-right">
                                                    <Controller
                                                        name="quantity"
                                                        control={form.control}
                                                        render={({ field, fieldState }) => {
                                                            return (
                                                                <Field
                                                                    data-invalid={fieldState.invalid}
                                                                    className="items-end"
                                                                >
                                                                    <Input
                                                                        id="quantity"
                                                                        {...field}
                                                                        aria-invalid={fieldState.invalid}
                                                                        placeholder="0"
                                                                        className="w-26!"
                                                                        type="number"
                                                                        min={0}
                                                                        onChange={(e) =>
                                                                            field.onChange(Number(e.target.value))
                                                                        }
                                                                    />
                                                                    {fieldState.invalid && (
                                                                        <FieldError errors={[fieldState.error]} />
                                                                    )}
                                                                </Field>
                                                            );
                                                        }}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                )}
                            </FieldGroup>
                        </CardWapper>

                        {/* Shipping */}
                        <CardWapper>
                            <FieldGroup>
                                <Controller
                                    name="shipping"
                                    control={form.control}
                                    render={({ field, fieldState }) => {
                                        return (
                                            <Field data-invalid={fieldState.invalid} orientation={"horizontal"}>
                                                <FieldLabel htmlFor="shipping">Vận chuyển</FieldLabel>
                                                <div className="flex items-center gap-x-1">
                                                    <span className="text-xs">Sản phẩm vật chất</span>

                                                    <Switch
                                                        onCheckedChange={(value) => {
                                                            field.onChange(value);
                                                            setIsShipping(value);
                                                        }}
                                                        id="shipping"
                                                        checked={field.value}
                                                    />
                                                </div>
                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        );
                                    }}
                                />

                                {isShipping && (
                                    <Controller
                                        name="customs_information"
                                        control={form.control}
                                        render={({ field, fieldState }) => (
                                            <Field data-invalid={fieldState.invalid}>
                                                <FieldLabel htmlFor="customs_information">Tỉnh/thành phố</FieldLabel>
                                                <Select
                                                    {...field}
                                                    onValueChange={field.onChange}
                                                    defaultValue={field.value}
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Thành phố" />
                                                    </SelectTrigger>
                                                    <SelectContent position="popper">
                                                        <SelectGroup>
                                                            <SelectLabel>Tỉnh/thành phố</SelectLabel>
                                                            {GOOGLE_PLACES_LOCATION.map((location) => {
                                                                return (
                                                                    <SelectItem key={location.id} value={location.id}>
                                                                        {location.name}
                                                                    </SelectItem>
                                                                );
                                                            })}
                                                        </SelectGroup>
                                                    </SelectContent>
                                                </Select>
                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        )}
                                    />
                                )}
                            </FieldGroup>
                        </CardWapper>

                        {/* Variants */}
                        <CardWapper>
                            <FieldGroup>
                                <Controller
                                    name="variants"
                                    control={form.control}
                                    render={({ field, fieldState }) => {
                                        return (
                                            <Field data-invalid={fieldState.invalid}>
                                                <FieldLabel htmlFor="variants">Biến thể</FieldLabel>

                                                {/* Variant components */}
                                                <Variants resourceImages={resourceImages} onChange={field.onChange} />

                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        );
                                    }}
                                />
                            </FieldGroup>
                        </CardWapper>
                    </div>

                    {/* Right Section */}
                    <div className={cn("", "flex-[1_1_240px]")}>
                        <CardWapper>
                            <FieldGroup>
                                {/* Status */}
                                <Controller
                                    name="status"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="status">Trạng thái</FieldLabel>
                                            <Select
                                                {...field}
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Chọn trạng thái" />
                                                </SelectTrigger>
                                                <SelectContent position="popper">
                                                    <SelectGroup>
                                                        <SelectLabel>Trạng thái</SelectLabel>
                                                        <SelectItem value="draft">Bản nháp</SelectItem>
                                                        <SelectItem value="published">Đã xuất bản</SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                            </FieldGroup>
                        </CardWapper>
                    </div>
                </div>
            </form>

            <div className="mt-4 flex justify-end">
                <Button type="submit" form="form-add-product" className="w-24">
                    Lưu <AiOutlineLoading className="ml-2 animate-spin" />
                </Button>
            </div>
        </div>
    );
};

export default ProductAdd;
