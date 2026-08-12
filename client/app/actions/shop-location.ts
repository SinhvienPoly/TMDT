import { ShopQueryDto } from "@/common/types";

export const getShopLocations = async (query: ShopQueryDto) => {
    const { name, shopId, city, district, streetAddress, ward, sortBy = "createdAt", sortOrder = "ASC" } = query;

    const response = await fetch(
        `${process.env.API_URL}/shop-location?shopId=${shopId ?? ""}&name=${name ?? ""}&streetAddress=${streetAddress ?? ""}&city=${city ?? ""}&ward=${ward ?? ""}&district=${district ?? ""}&sortBy=${sortBy}&sortOrder=${sortOrder}`,

        {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        },
    );

    const shopLocations = await response.json();
    return shopLocations.data;
};
