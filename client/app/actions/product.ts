import { CreateProductDto } from "@/generated/schemas";

export const createProduct = async (data: CreateProductDto) => {
    // const response = await fetch(`${process.env.API_URL}/products`, {
    //     method: "POST",
    //     credentials: "include",
    //     headers: {
    //         "Content-Type": "application/json",
    //     },
    //     body: JSON.stringify(data),
    // });
    // const product = await response.json();
    // return product;
};
