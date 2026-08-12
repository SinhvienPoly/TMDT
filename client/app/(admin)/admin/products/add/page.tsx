import { getCategories } from "@/app/actions/category";
import ProductAdd from "./product-add";
import { getAllImages } from "@/app/actions/cloudinary";
import { getShopLocations } from "@/app/actions/shop-location";

const ProductAddPage = async () => {
    const cloudinaryImages = await getAllImages();

    // console.log(cloudinaryImages);

    // ------------ Thể loại -------------------------
    const categories = await getCategories();

    // ------------ Cửa hàng/kho -------------------------
    const shopLocations = await getShopLocations({
        name: undefined,
        shopId: undefined,
        city: undefined,
        streetAddress: undefined,
        type: undefined,
    });

    return (
        <ProductAdd resourceImages={cloudinaryImages} categoriesData={categories} shopLocationsData={shopLocations} />
    );
};

export default ProductAddPage;
