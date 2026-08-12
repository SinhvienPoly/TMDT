import { ShopSortBy, ShopStatus, ShopType } from "./enums";

export type ShopQueryDto = {
    shopId?: number;

    name?: string;

    type?: ShopType;

    status?: ShopStatus;

    streetAddress?: string;

    ward?: string;

    district?: string;

    city?: string;

    sortBy?: ShopSortBy;

    sortOrder?: "ASC" | "DESC";
};
