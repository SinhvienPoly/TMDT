"use client";

const ResourceImage = dynamic(() => import("@/components/resource-image"), {
    ssr: false,
    loading: () => <p className="text-center mt-10">Đang tải trình soạn thảo...</p>,
});

import { Dispatch, ReactNode, SetStateAction, useState } from "react";
import dynamic from "next/dynamic";

import { useRouter } from "next/navigation";

// Cloudinary Cli

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";

import { MdSearch } from "react-icons/md";

import { cn } from "@/lib/utils";
import UploadFile from "./upload-file";
import UploadFileLink from "./upload-file-link";
import type { ResourceApiResponse } from "@/lib/cloudinary";
import { SelectTypeImageEnum } from "@/types/image";

type ControlImageProps = {
    children: ReactNode;
    resourceImages?: ResourceApiResponse | null;

    selectTypeImage: SelectTypeImageEnum;
    // Multiple selected file
    imageState?: Set<string>;
    setImagesState?: Dispatch<SetStateAction<Set<string>>>;

    // Update value for data
    updateValueForData?: (name: string, field: keyof { imageUrl: string }, value: string | number) => void;
    variantsForData?: string;
    //
};

const ControlImage = ({
    children,
    resourceImages,
    imageState,
    setImagesState,
    updateValueForData,
    selectTypeImage,
    variantsForData,
}: ControlImageProps) => {
    const router = useRouter();

    const [open, setOpen] = useState(false);

    const [isConfirmed, setIsConfirmed] = useState(false);
    // console.log("Temp state", tempImages);

    // Khi mở Dialog, copy ảnh từ state chính sang state tạm
    const handleOpenChange = (newOpen: boolean) => {
        // Nếu hành động là ĐÓNG (newOpen = false)
        if (!newOpen) {
            // Nếu không phải do nhấn "Done" (isConfirmed = false) thì mới xóa Set
            if (!isConfirmed) {
                setImagesState!(new Set());
                console.log("Đóng bất thường - Đã xóa Set");
            }
            // Reset flag sau khi đóng xong để chuẩn bị cho lần mở sau
            setIsConfirmed(false);
        }
        setOpen(newOpen);
    };

    const handleDone = () => {
        // 1. Đánh dấu là người dùng chủ động nhấn Done
        setIsConfirmed(true);
        // 2. Đóng Popover
        setOpen(false);
        console.log("Đã nhấn Done - Giữ lại dữ liệu Set");
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-245! w-full">
                <DialogHeader>
                    <DialogTitle className="flex gap-x-4">
                        Lựa chọn hình ảnh{" "}
                        <Button className="-mt-2" size={"sm"} onClick={() => router.refresh()}>
                            Tải lại
                        </Button>
                    </DialogTitle>
                    <DialogDescription>Vui lòng tải lên hình ảnh trước khi chọn.</DialogDescription>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <Field className="max-w-lg w-full">
                            {/* <FieldLabel htmlFor="input-group-file">Tìm kiếm</FieldLabel> */}
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <MdSearch size={18} />
                                </InputGroupAddon>
                                <InputGroupInput id="input-group-file" placeholder="tìm kiếm file..." />
                            </InputGroup>
                        </Field>

                        <div className="flex flex-wrap gap-4">
                            {/* Sort by file*/}
                            <Select>
                                <SelectTrigger className="w-32">
                                    <SelectValue placeholder="Sắp xếp" />
                                </SelectTrigger>
                                <SelectContent position="popper" align="end">
                                    <SelectGroup>
                                        <SelectItem value="lastest">Ngày thêm (mới nhất)</SelectItem>
                                        <SelectItem value="oldest">Ngày thêm (cũ nhất)</SelectItem>
                                        <SelectItem value="fileaz">Tên file (A-Z)</SelectItem>
                                        <SelectItem value="fileza">Tên file (Z-A)</SelectItem>
                                        <SelectItem value="smallest">Kích cỡ (nhỏ nhất)</SelectItem>
                                        <SelectItem value="largest">Kích cỡ (lớn nhất)</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            {/* View by */}
                            <Select>
                                <SelectTrigger className="w-32">
                                    <SelectValue placeholder="Xem theo" />
                                </SelectTrigger>
                                <SelectContent position="popper" align="end">
                                    <SelectGroup>
                                        <SelectItem value="list">Dạng danh sách</SelectItem>
                                        <SelectItem value="grid">Dạng lưới</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            {/* Sort by size */}
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button size={"sm"}>Kích cỡ</Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80">
                                    <div className="grid gap-4">
                                        <div className="grid gap-2">
                                            <div className="grid grid-cols-3 items-center gap-4">
                                                <Label htmlFor="minsize">Min (MB)</Label>
                                                <Input
                                                    type="number"
                                                    id="minsize"
                                                    defaultValue=""
                                                    className="col-span-2 h-8"
                                                />
                                            </div>
                                            <div className="grid grid-cols-3 items-center gap-4">
                                                <Label htmlFor="maxsize">Max (MB)</Label>
                                                <Input
                                                    type="number"
                                                    id="maxsize"
                                                    defaultValue=""
                                                    className="col-span-2 h-8"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>
                </DialogHeader>
                <div className="-mx-4 scrollbar max-h-[50vh] overflow-y-auto px-4">
                    <div
                        className={cn(
                            "relative",
                            "flex justify-center items-center flex-wrap",
                            "border-dashed border-2 border-border",
                            "min-h-30 h-full",
                        )}
                    >
                        {/* Upload file*/}
                        <UploadFile />

                        {/* Upload file link */}
                        <UploadFileLink />
                    </div>

                    {/* Images container */}
                    <ResourceImage
                        resourceImages={resourceImages!}
                        imageState={imageState}
                        setImagesState={setImagesState}
                        selectTypeImage={selectTypeImage}
                        updateValueForData={updateValueForData}
                        variantsForData={variantsForData}
                    />
                </div>
                <DialogFooter>
                    <Button
                        onClick={handleDone}
                        disabled={imageState?.size === 0}
                        className="from-green-500 to-green-500 dark:from-green-500 dark:to-green-500 text-white!"
                        size={"sm"}
                    >
                        Done
                    </Button>
                    <DialogClose asChild>
                        <Button size={"sm"}>Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ControlImage;
