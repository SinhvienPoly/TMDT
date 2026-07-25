"use server";

import { revalidatePath } from "next/cache";

import cloudinary from "@/lib/cloudinary";
import type { DeleteApiResponse, ResourceApiResponse, UploadApiResponse } from "@/lib/cloudinary";

import { CloudActionState, CloudeUploadActionState, UploadResult } from "@/types/cloudinary";

export const uploadImages = async (data: File[]): Promise<CloudeUploadActionState> => {
    if (!data || data.length === 0 || data[0].size === 0) {
        return {
            success: false,
            message: "Vui lòng chọn ít nhất một ảnh.",
        };
    }

    const uploadResults: UploadResult[] = [];

    try {
        for (const file of data) {
            // 1. Chuyển File object sang ArrayBuffer -> Buffer
            const arrayBuffer = await file.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);

            // 2. Upload lên Cloudinary bằng Promise (vì SDK Node.js dùng callback)
            const result = await new Promise<UploadApiResponse | undefined>((resolve, reject) => {
                cloudinary.uploader
                    .upload_stream({ folder: "uploads" }, (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    })
                    .end(buffer);
            });

            uploadResults.push({
                url: result!.secure_url!,
                public_id: result!.public_id!,
            });
        }

        revalidatePath("/admin/products/add");

        return {
            success: true,
            message: `Đã tải lên thành công ${uploadResults.length} ảnh.`,
            data: uploadResults,
        };
    } catch (error) {
        console.error("Upload error:", error);
        return { success: false, message: "Có lỗi xảy ra khi tải ảnh lên Cloudinary." };
    }
};

export const uploadWithUrl = async (imageUrl: string | null) => {
    if (!imageUrl) {
        return {
            success: false,
            error: "Không tìm thấy dữ liệu tải lên",
        };
    }

    try {
        // Cloudinary hỗ trợ truyền trực tiếp URL vào hàm upload
        const result = await cloudinary.uploader.upload(imageUrl, {
            folder: "uploads", // Thư mục lưu trữ trên Cloudinary
            resource_type: "image",
        });

        return {
            success: true,
            data: result.secure_url,
            message: "Tải ảnh lên thành công",
        };
    } catch (error) {
        console.error("Cloudinary Upload Error:", error);
        return {
            success: false,
            error: "Không thể tải ảnh lên từ URL này",
        };
    }
};

export const getAllImages = async (): Promise<ResourceApiResponse | null> => {
    try {
        const results = await cloudinary.search
            .expression("resource_type:image")
            .sort_by("created_at", "desc")
            .max_results(30)
            .execute();

        return results;
    } catch (error) {
        const err = error as Error;
        console.log(err.message);

        return null;
    }
};

export const deleteImageAction = async (data: Set<string>): Promise<CloudActionState> => {
    if (!data || data.size === 0) {
        return {
            success: false,
            message: "Không tìm thấy ID ảnh để xóa.",
        };
    }
    try {
        for (const publicId of data) {
            const result = await cloudinary.uploader.destroy(publicId);
            if (result.result !== "ok") {
                return {
                    success: false,
                    message: `Lỗi xóa ảnh ${result.result}`,
                };
            }

            revalidatePath("/admin/products/add");
            // revalidateTag('products','');
            // refresh();
        }

        return {
            success: true,
            message: "Ảnh đã được xóa vĩnh viễn.",
        };
    } catch (error) {
        // Ép kiểu error để lấy message an toàn
        const err = error as DeleteApiResponse;
        return {
            success: false,
            message: err.message,
        };
    }
};
