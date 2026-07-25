export type CloudActionState = {
    success: boolean;
    message: string;
    errors?: string[]; // Cho phép liệt kê nhiều lỗi nếu cần
};

export type UploadResult = {
    url: string;
    public_id: string;
};

export type CloudeUploadActionState = {
    success: boolean;
    message: string;
    data?: UploadResult[];
};

// export type CloudinaryApiResourceResponse = {};
