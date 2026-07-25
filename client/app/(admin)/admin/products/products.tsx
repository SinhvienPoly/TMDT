"use client";

import Link from "next/link";

import HeadingBagde from "@/components/heading-bagde";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DataTable } from "./data-table";
import { columns } from "./columns";

type Payment = {
    id: string;
    amount: number;
    status: "pending" | "processing" | "success" | "failed";
    email: string;
};

export const payments: Payment[] = [
    {
        id: "728ed52f",
        amount: 100,
        status: "pending",
        email: "m@example.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    {
        id: "489e1d42",
        amount: 125,
        status: "processing",
        email: "example@gmail.com",
    },
    // ...
];

const Products = () => {
    return (
        <div>
            <div className={cn("flex items-center justify-between")}>
                <HeadingBagde paths={["/admin/dashboard", "/admin/products"]} />
                <div className="flex gap-x-2">
                    <Button className="h-7" size={"sm"}>
                        Xuất file
                    </Button>
                    <Button className="h-7" size={"sm"}>
                        Nhập file
                    </Button>
                    <Link href={"/admin/products/add"}>
                        <Button
                            className="h-7 from-zinc-900 to-zinc-900 dark:from-zinc-50 dark:to-zinc-50 text-white! dark:text-black!"
                            size={"sm"}
                        >
                            Thêm sản phẩm
                        </Button>
                    </Link>
                </div>
            </div>

            <div>
                <DataTable columns={columns} data={payments} />
            </div>
        </div>
    );
};

export default Products;
