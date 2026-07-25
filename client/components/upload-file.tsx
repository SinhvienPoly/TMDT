"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileUploader } from "react-drag-drop-files";
import { toast } from "sonner";

import { uploadImages } from "@/app/actions/cloudinary";
import CustomLoading from "./custom-loading";

const fileTypes = ["JPG", "PNG", "GIF"];

const UploadFile = () => {
    const router = useRouter();
    // Form action

    const [pending, action] = useTransition();

    const handleUploadFileCallBack = (files: File | File[] | null) => {
        const deFileList = [...(files! as File[])];

        action(async () => {
            await uploadImages(deFileList)
                .then((res) => {
                    toast.success(res.message);
                    router.refresh();
                })
                .catch((err) => toast.error(err));
        });
    };

    // console.log(fileArray);

    return (
        <>
            {pending && <CustomLoading />}

            <FileUploader
                handleChange={handleUploadFileCallBack}
                name="files"
                multiple
                types={fileTypes}
                classes="drag-image drop_area"
            />
        </>
    );
};

export default UploadFile;
