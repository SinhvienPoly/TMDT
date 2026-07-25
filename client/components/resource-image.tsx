"use client";

export const dynamic = "force-dynamic";

import { Dispatch, SetStateAction, useState, useTransition } from "react";
// import { useRouter } from "next/navigation";
import Image from "next/image";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Button } from "./ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { GoTrash } from "react-icons/go";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

import SkeletonLoadingImage from "./skeleton-loading-image";
import { deleteImageAction } from "@/app/actions/cloudinary";
import type { ResourceApiResponse } from "@/lib/cloudinary";
import { useResponsive } from "@/hooks/use-responsive";
import { SelectTypeImageEnum } from "@/types/image";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type ResourceImageProps = {
    resourceImages: ResourceApiResponse;

    // Multiple selected file
    imageState?: Set<string>;
    setImagesState?: Dispatch<SetStateAction<Set<string>>>;

    selectTypeImage: SelectTypeImageEnum;

    // Update value for data
    updateValueForData?: (variantName: string, field: keyof { url: string }, value: string | number) => void;
    variantsForData?: string;
};

const ResourceImage = ({
    resourceImages,
    imageState,
    setImagesState,
    updateValueForData,
    selectTypeImage,
    variantsForData,
}: ResourceImageProps) => {
    // Router navigation
    // const router = useRouter();

    // Form action
    // const [state, deleteAction, isPending] = useActionState(deleteImageAction, null);
    const [pending, deleteAction] = useTransition();

    // console.log(state);

    // State
    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set([]));
    const [openDeleteState, setOpenDeleteState] = useState<boolean>(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    //
    const breakpoints = useResponsive([426, 768]);

    // Handle
    const handleCheckbox = (public_id: string, checked: boolean, url?: string) => {
        const newSelected = new Set(selectedRows);
        const newImageSelected = new Set(imageState);

        if (checked) {
            newSelected.add(public_id);
            newImageSelected.add(url!);
        } else {
            newSelected.delete(public_id);
            newImageSelected.delete(url!);
        }
        setSelectedRows(newSelected);
        setImagesState!(newImageSelected);
    };

    const handleCheck = (id: string, checked: boolean, url: string) => {
        // Nếu bấm vào ô đã chọn rồi thì bỏ chọn (null), nếu không thì chọn ID mới
        setSelectedId(selectedId === id ? null : id);
        const newImageSelected = new Set(imageState);

        if (checked) {
            updateValueForData!(variantsForData!, "url", url);
            newImageSelected.add(url!);
        }
        setImagesState!(newImageSelected);
    };

    // Hàm xử lý khi trạng thái đóng/mở của Popover thay đổi

    const handleDeleteSelectedRows = () => {
        deleteAction(async () => {
            await deleteImageAction(selectedRows)
                .then((res) => {
                    if (res.success) {
                        toast.success(res.message);
                    } else {
                        toast.error(res.message);
                    }
                })
                .then(() => {
                    setSelectedRows(new Set([]));
                    setOpenDeleteState(false);
                });
        });
    };

    return (
        <div>
            <AlertDialog open={openDeleteState}>
                <AlertDialogTrigger asChild>
                    {selectedRows.size > 0 && (
                        <Button
                            type="button"
                            onClick={() => setOpenDeleteState(true)}
                            size={"sm"}
                            className="my-4 from-red-500 to-red-500 dark:from-red-500 dark:to-red-500 text-white!"
                        >
                            Delete
                        </Button>
                    )}
                </AlertDialogTrigger>
                <AlertDialogContent
                    size="sm"
                    onCloseAutoFocus={(e) => {
                        // Ngăn chặn sự cố focus tranh chấp giữa 2 lớp layer

                        e.preventDefault();
                    }}
                >
                    <AlertDialogHeader>
                        <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
                            <GoTrash size={20} />
                        </AlertDialogMedia>
                        <AlertDialogTitle>Bạn có chắc xóa ảnh đã chọn không?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Thao tác này sẽ xóa vĩnh viễn hình ảnh này này. Xem Cài đặt xóa mọi kỷ niệm được lưu trong
                            cuộc trò chuyện này.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel
                            type="button"
                            className="w-full"
                            variant="outline"
                            onClick={() => setOpenDeleteState(false)}
                        >
                            Hủy
                        </AlertDialogCancel>
                        <AlertDialogAction
                            disabled={pending || selectedRows.size === 0}
                            type="button"
                            className="w-full from-red-500 to-red-500 text-white!"
                            variant="destructive"
                            onClick={handleDeleteSelectedRows}
                        >
                            {pending ? <AiOutlineLoading3Quarters className="animate-spin" size={16} /> : "Xóa"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {selectTypeImage === SelectTypeImageEnum.MULTIPLE && (
                <FieldGroup className="relative">
                    <div
                        className={cn("grid grid-cols-6", "gap-4 mt-4 mb-8", {
                            "grid-cols-2": breakpoints === 0,
                            "grid-cols-4": breakpoints === 1,
                        })}
                    >
                        {resourceImages ? (
                            resourceImages?.resources.map((img) => (
                                <Field
                                    className={cn(
                                        "overflow-hidden w-full h-full relative",
                                        "border border-primary/30 rounded pt-1",
                                        {
                                            "": breakpoints !== 0,
                                            "": breakpoints === 0,
                                        },
                                    )}
                                    key={img.public_id}
                                    orientation="horizontal"
                                >
                                    {/* Checkbox multiple */}

                                    <Checkbox
                                        onCheckedChange={(checked) =>
                                            handleCheckbox(img.public_id, checked === true, img.url)
                                        }
                                        checked={selectedRows.has(img.public_id) || imageState?.has(img.url)}
                                        className="absolute top-2 left-2"
                                        id={img.public_id}
                                        name={img.public_id}
                                    />

                                    {/* Checkbox only */}

                                    <FieldLabel className="flex-col" htmlFor={img.public_id}>
                                        <Image
                                            id={img.public_id}
                                            className={cn("", "object-cover w-25 h-25")}
                                            width={102}
                                            height={102}
                                            alt={img.resource_type}
                                            src={img.url}
                                        />
                                        <p className="flex-1 truncate">
                                            {img.filename.slice(10)}....({img.format})
                                        </p>
                                    </FieldLabel>
                                </Field>
                            ))
                        ) : (
                            <SkeletonLoadingImage />
                        )}
                    </div>
                </FieldGroup>
            )}
            {SelectTypeImageEnum.ONLY && (
                <FieldGroup className="relative">
                    <div
                        className={cn("grid grid-cols-6", "gap-4 mt-4 mb-8", {
                            "grid-cols-2": breakpoints === 0,
                            "grid-cols-4": breakpoints === 1,
                        })}
                    >
                        {resourceImages ? (
                            resourceImages?.resources.map((img) => (
                                <Field
                                    className={cn(
                                        "overflow-hidden w-full h-full relative",
                                        "border border-primary/30 rounded pt-1",
                                        {
                                            "": breakpoints !== 0,
                                            "": breakpoints === 0,
                                        },
                                    )}
                                    key={img.public_id}
                                    orientation="horizontal"
                                >
                                    {/* Checkbox multiple */}

                                    <Checkbox
                                        onCheckedChange={(checked) =>
                                            handleCheck(img.public_id, checked === true, img.url)
                                        }
                                        checked={selectedId === img.public_id}
                                        className="absolute top-2 left-2"
                                        id={img.public_id}
                                        name={img.public_id}
                                    />

                                    {/* Checkbox only */}

                                    <FieldLabel className="flex-col" htmlFor={img.public_id}>
                                        <Image
                                            id={img.public_id}
                                            className={cn("", "object-cover w-25 h-25")}
                                            width={102}
                                            height={102}
                                            alt={img.resource_type}
                                            src={img.url}
                                        />
                                        <p className="flex-1 truncate">
                                            {img.filename.slice(10)}....({img.format})
                                        </p>
                                    </FieldLabel>
                                </Field>
                            ))
                        ) : (
                            <SkeletonLoadingImage />
                        )}
                    </div>
                </FieldGroup>
            )}
            {parseInt(resourceImages.resources.length.toString()) === 0 && <h2>Không có ảnh nảo</h2>}
        </div>
    );
};

export default ResourceImage;
