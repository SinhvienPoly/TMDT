import { components } from "./api-types";

/* ----------- DTO ------------- */

export type CreatUserDto = components["schemas"]["CreateUserDto"];
export type UpdateUserDto = components["schemas"]["UpdateUserDto"];
export type SigninDto = components["schemas"]["SignInDto"];
export type CreateCategoryDto = components["schemas"]["CreateCategoryDto"];
export type UpdateCategoryDto = components["schemas"]["UpdateCategoryDto"];
export type CategoryMetadataDto = components["schemas"]["CategoryMetadataDto"];
export type CreateProductImageDto = components["schemas"]["CreateProductImageDto"];
export type UpdateProductImageDto = components["schemas"]["UpdateProductImageDto"];
export type CreateProductVariantDto = components["schemas"]["CreateProductVariantDto"];
export type UpdateProductVariantDto = components["schemas"]["UpdateProductVariantDto"];
export type BulkCreateVariantDto = components["schemas"]["BulkCreateVariantDto"];
export type UpdateVariantStockDto = components["schemas"]["UpdateVariantStockDto"];
export type UpdateVariantPriceDto = components["schemas"]["UpdateVariantPriceDto"];
export type ReorderVariantsDto = components["schemas"]["ReorderVariantsDto"];
export type VariantOrderItem = components["schemas"]["VariantOrderItem"];
export type CreateProductDto = components["schemas"]["CreateProductDto"];
export type CreateShopLocationDto = components["schemas"]["CreateShopLocationDto"];
export type UpdateShopLocationDto = components["schemas"]["UpdateShopLocationDto"];

/* ----------- Entity ------------- */

export type CategoryEntity = components["schemas"]["Category"];
export type UserEntity = components["schemas"]["User"];
export type ProductEntity = components["schemas"]["Product"];
export type ProductVariantEntity = components["schemas"]["ProductVariant"];
export type ProductImageEntity = components["schemas"]["ProductImage"];
export type InventoryStockEntity = components["schemas"]["InventoryStock"];
export type ShopLocationEntity = components["schemas"]["ShopLocation"];

/* ----------- Enum ------------- */
export type Role = components["schemas"]["Role"];
export type ShopType = components["schemas"]["ShopType"];
export type ShopStatus = components["schemas"]["ShopStatus"];
export type VariantSortBy = components["schemas"]["VariantSortBy"];
export type ProductStatus = components["schemas"]["ProductStatus"];
export type ProductCondition = components["schemas"]["ProductCondition"];
