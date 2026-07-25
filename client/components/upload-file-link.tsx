"use client";

import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { useState, useTransition } from "react";
import { uploadWithUrl } from "@/app/actions/cloudinary";
import { toast } from "sonner";

const UploadFileLink = () => {
    const [fileLink, setFileLink] = useState<string | null>(null);

    const [pending, action] = useTransition();

    const handleUploadFileLink = () => {
        action(async () => {
            await uploadWithUrl(fileLink).then((res) => {
                if (!res.success) {
                    toast.error(res.error);
                } else {
                    toast.success(res.message);
                }
            });
        });
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button size={"sm"} className="absolute top-10 left-1/2 -translate-y-1/2 -translate-x-1/2">
                    Tải ảnh bằng link
                    <MdOutlineKeyboardArrowDown />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="start">
                <Label htmlFor="imageurl">Link hình ảnh</Label>
                <Input
                    type="input"
                    onChange={(e) => setFileLink(e.target.value)}
                    id="imageurl"
                    defaultValue=""
                    placeholder="https://"
                    className="h-8"
                />

                <div className="flex">
                    <Button
                        onClick={handleUploadFileLink}
                        disabled={pending || !fileLink}
                        className="w-13 h-7"
                        size={"sm"}
                    >
                        Thêm
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
};

export default UploadFileLink;
