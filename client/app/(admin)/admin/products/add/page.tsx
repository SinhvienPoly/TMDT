import ProductAdd from "./product-add";
import { getAllImages } from "@/app/actions/cloudinary";

const ProductAddPage = async () => {
    const cloudinaryImages = await getAllImages();

    // console.log(cloudinaryImages);

    return <ProductAdd resourceImages={cloudinaryImages} />;
};

export default ProductAddPage;
