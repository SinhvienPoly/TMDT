import {
    v2 as cloudinary,
    DeleteApiResponse,
    UploadApiResponse,
    UploadResponseCallback,
    ResourceApiResponse,
} from "cloudinary";

// Cấu hình một lần duy nhất
cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});

export type { DeleteApiResponse, UploadApiResponse, UploadResponseCallback, ResourceApiResponse };

export default cloudinary;
