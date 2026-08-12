"use client";

import { Controller, useFormContext } from "react-hook-form";
import { TagsInput } from "react-tag-input-component";

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Checkbox } from "../ui/checkbox";
import { Label } from "../ui/label";

import { PRODUCT_CONDITION, PRODUCT_STATUS } from "@/common/consts";
import { FormValues } from "./variant-type";
import CardWapper from "../card-wrapper";

const BaseActive = () => {
    /*-------------- Form state ------------------------------------------*/
    const form = useFormContext<FormValues>();

    return (
        <>
            {/* ------------------ Thông tin hoạt động cơ bản --------------------------------------------------------- */}
            <CardWapper>
                <FieldGroup>
                    {/* ------------- Thẻ tên (hỗ trợ truy vấn) -------------*/}
                    <Controller
                        name="isNew"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                                <Checkbox
                                    checked={field.value}
                                    onCheckedChange={(checked) => field.onChange(checked)}
                                    id="isNew"
                                    name="isNew"
                                    className="data-checked:bg-green-500 dark:data-checked:bg-green-500"
                                />
                                <Label htmlFor="isNew">Hàng mới</Label>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {/* ------------- Thẻ tên (hỗ trợ truy vấn) -------------*/}
                    <Controller
                        name="isFeatured"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                                <Checkbox
                                    checked={field.value}
                                    onCheckedChange={(checked) => field.onChange(checked)}
                                    id="isFeatured"
                                    name="isFeatured"
                                    className="data-checked:bg-green-500 dark:data-checked:bg-green-500"
                                />
                                <Label htmlFor="isFeatured">Hàng nổi bật</Label>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {/* ------------- Trạng thái sản phẩm -------------*/}
                    <Controller
                        name="status"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="status">Trạng thái sản phẩm</FieldLabel>
                                <Select {...field} onValueChange={field.onChange}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Chọn trạng thái" />
                                    </SelectTrigger>
                                    <SelectContent position="popper">
                                        <SelectGroup>
                                            <SelectLabel>Trạng thái</SelectLabel>
                                            {PRODUCT_STATUS.map((item) => (
                                                <SelectItem key={item.value} value={item.value}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {/* ------------- Tình trạng sản phẩm -------------*/}
                    <Controller
                        name="condition"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="condition">Tình trạng sản phẩm</FieldLabel>
                                <Select {...field} onValueChange={field.onChange}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Chọn trạng thái" />
                                    </SelectTrigger>
                                    <SelectContent position="popper">
                                        <SelectGroup>
                                            <SelectLabel>Tình trạng</SelectLabel>
                                            {PRODUCT_CONDITION.map((item) => (
                                                <SelectItem key={item.value} value={item.value}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {/* ------------- Thẻ tên (hỗ trợ truy vấn) -------------*/}
                    <Controller
                        name="tags"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="tags">Thẻ</FieldLabel>
                                <TagsInput value={field.value} onChange={field.onChange} />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                </FieldGroup>
            </CardWapper>
        </>
    );
};

export default BaseActive;
