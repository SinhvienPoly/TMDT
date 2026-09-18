import { ShopQueryDto } from "@/common/types";

export const getShopLocations = async (query: ShopQueryDto) => {
  try {
    const {
      name,
      shopId,
      city,
      district,
      streetAddress,
      ward,
      sortBy = "createdAt",
      sortOrder = "ASC",
    } = query;

    const response = await fetch(
      `${process.env.API_URL}/api/shop-location`,

      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      },
    );

    const shopLocations = await response.json();

    return shopLocations.data || [];
  } catch (error) {
    return error;
  } finally {
    return [];
  }
};
