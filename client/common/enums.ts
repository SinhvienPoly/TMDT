export enum ProductStatus {
    DRAFT = "draft",
    ACTIVE = "active",
    OUT_OF_STOCK = "out_of_stock",
    DISCONTINUED = "discontinued",
    COMING_SOON = "coming_soon",
}

export enum ProductCondition {
    NEW = "new",
    LIKE_NEW = "like_new",
    GOOD = "good",
    FAIR = "fair",
}

export enum ShopStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    TEMPORARILY_CLOSED = "temporarily_closed",
}

export enum ShopType {
    MAIN_WAREHOUSE = "main_warehouse",
    BRANCH = "branch",
    PICKUP_POINT = "pickup_point",
    PARTNER = "partner",
}

export enum ShopSortBy {
    NAME = "name",
    OPEN_TIME = "openTime",
    CREATED_AT = "createdAt",
}
