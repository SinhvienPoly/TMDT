import { IoPeople, IoPricetag, IoSettings, IoBook } from "react-icons/io5";
import { IoMdHome } from "react-icons/io";
import { TiDropbox } from "react-icons/ti";
import { RiDiscountPercentFill } from "react-icons/ri";
import { FaImage } from "react-icons/fa";
import { SiSimpleanalytics } from "react-icons/si";

import { ProductStatus, ProductCondition } from "./enums";

export const PRODUCT_STATUS = [
    {
        label: "Hoạt động",

        value: ProductStatus.ACTIVE,
    },
    {
        label: "Sớm ra mắt",
        value: ProductStatus.COMING_SOON,
    },
    {
        label: "Ngừng bán",
        value: ProductStatus.DISCONTINUED,
    },
    {
        label: "Nháp",
        value: ProductStatus.DRAFT,
    },
    {
        label: "Hết hàng",
        value: ProductStatus.OUT_OF_STOCK,
    },
];

export const PRODUCT_CONDITION = [
    {
        label: "Hỏng",

        value: ProductCondition.FAIR,
    },
    {
        label: "Tốt",
        value: ProductCondition.GOOD,
    },
    {
        label: "Kiểu mới",
        value: ProductCondition.LIKE_NEW,
    },
    {
        label: "Mới",
        value: ProductCondition.NEW,
    },
];

export const BRAND = [
    // Thời trang & Bán lẻ (Fashion & Retail)
    "TokyoLife",
    "Uniqlo",
    "Zara",
    "Nike",
    "Adidas",
    "Louis Vuitton",
    "Chanel",
    "Gucci",
    "Canifa",
    "H&M",

    // Công nghệ (Tech)
    "Apple",
    "Samsung",
    "Sony",
    "Microsoft",
    "Google",
    "Xiaomi",
    "LG",
    "NVIDIA",
    "Intel",
    "Asus",

    // Ô tô & Xe máy (Automotive)
    "Tesla",
    "Toyota",
    "Honda",
    "Mercedes-Benz",
    "BMW",
    "Hyundai",
    "Ford",
    "VinFast",
    "Porsche",
    "Audi",

    // Tiêu dùng & F&B (Consumer & Food)
    "Coca-Cola",
    "Pepsi",
    "Starbucks",
    "McDonald's",
    "KFC",
    "Highlands Coffee",
    "Nestlé",
    "Unilever",
    "Heineken",
];

export const GOOGLE_PLACES_LOCATION = [
    { id: "TP Hà Nội", name: "TP Hà Nội", population: 8718000, area: 3359.8, note: "" },
    { id: "TP Huế", name: "TP Huế", population: 1236393, area: 4947.1, note: "" },
    { id: "Quảng Ninh", name: "Quảng Ninh", population: 1429841, area: 6207.9, note: "" },
    { id: "Cao Bằng", name: "Cao Bằng", population: 555809, area: 6700.4, note: "" },
    { id: "Lạng Sơn", name: "Lạng Sơn", population: 813978, area: 8310.2, note: "" },
    { id: "Lai Châu", name: "Lai Châu", population: 494626, area: 9068.7, note: "" },
    { id: "Điện Biên", name: "Điện Biên", population: 653422, area: 9539.9, note: "" },
    { id: "Sơn La", name: "Sơn La", population: 1327430, area: 14109.8, note: "" },
    { id: "Thanh Hóa", name: "Thanh Hóa", population: 3760650, area: 11114.7, note: "" },
    { id: "Nghệ An", name: "Nghệ An", population: 3470988, area: 16493.7, note: "" },
    { id: "Hà Tĩnh", name: "Hà Tĩnh", population: 1622901, area: 5994.4, note: "" },
    {
        id: "Tuyên Quang",
        name: "Tuyên Quang",
        population: 1865270,
        area: 13795.5,
        note: "Sáp nhập Hà Giang và Tuyên Quang",
    },
    { id: "Lào Cai", name: "Lào Cai", population: 1778785, area: 13256.92, note: "Sáp nhập Lào Cai và Yên Bái" },
    {
        id: "Thái Nguyên",
        name: "Thái Nguyên",
        population: 1799489,
        area: 8375.2,
        note: "Sáp nhập Thái Nguyên và Bắc Kạn",
    },
    {
        id: "Phú Thọ",
        name: "Phú Thọ",
        population: 4022638,
        area: 9361.38,
        note: "Sáp nhập Hòa Bình, Vĩnh Phúc, Phú Thọ",
    },
    { id: "Bắc Ninh", name: "Bắc Ninh", population: 3619433, area: 4718.6, note: "Sáp nhập Bắc Ninh và Bắc Giang" },
    { id: "Hưng Yên", name: "Hưng Yên", population: 3567943, area: 2514.81, note: "Sáp nhập Hưng Yên và Thái Bình" },
    {
        id: "TP Hải Phòng",
        name: "TP Hải Phòng",
        population: 4664124,
        area: 3194.72,
        note: "Sáp nhập TP Hải Phòng và Hải Dương",
    },
    {
        id: "Ninh Bình",
        name: "Ninh Bình",
        population: 4412264,
        area: 3942.62,
        note: "Sáp nhập Hà Nam, Nam Định và tỉnh Ninh Bình",
    },
    {
        id: "Quảng Trị",
        name: "Quảng Trị",
        population: 1870845,
        area: 12700.0,
        note: "Sáp nhập Quảng Bình và Quảng Trị",
    },
    {
        id: "TP Đà Nẵng",
        name: "TP Đà Nẵng",
        population: 3065628,
        area: 11859.59,
        note: "Sáp nhập Quảng Nam và TP Đà Nẵng",
    },
    {
        id: "Quảng Ngãi",
        name: "Quảng Ngãi",
        population: 2161755,
        area: 14832.55,
        note: "Sáp nhập Kon Tum và Quảng Ngãi",
    },
    { id: "Gia Lai", name: "Gia Lai", population: 3583693, area: 21576.53, note: "Sáp nhập Gia Lai và Bình Định" },
    {
        id: "Khánh Hòa",
        name: "Khánh Hòa",
        population: 2243554,
        area: 8555.86,
        note: "Sáp nhập Ninh Thuận và Khánh Hòa",
    },
    {
        id: "Lâm Đồng",
        name: "Lâm Đồng",
        population: 3872999,
        area: 24233.07,
        note: "Sáp nhập Đắk Nông, Bình Thuận và Lâm Đồng",
    },
    { id: "Đắk Lắk", name: "Đắk Lắk", population: 3346853, area: 18096.4, note: "Sáp nhập Phú Yên và Đắk Lắk" },
    {
        id: "TPHCM",
        name: "TPHCM",
        population: 14002598,
        area: 6772.59,
        note: "Sáp nhập Bà Rịa - Vũng Tàu, Bình Dương và TPHCM",
    },
    { id: "Đồng Nai", name: "Đồng Nai", population: 4491408, area: 12737.18, note: "Sáp nhập Bình Phước và Đồng Nai" },
    { id: "Tây Ninh", name: "Tây Ninh", population: 3254170, area: 8536.44, note: "Sáp nhập Tây Ninh và Long An" },
    {
        id: "TP Cần Thơ",
        name: "TP Cần Thơ",
        population: 4199824,
        area: 6360.83,
        note: "Sáp nhập Sóc Trăng, Hậu Giang và TP Cần Thơ",
    },
    {
        id: "Vĩnh Long",
        name: "Vĩnh Long",
        population: 4257581,
        area: 6296.2,
        note: "Sáp nhập Bến Tre, Vĩnh Long và Trà Vinh",
    },
    {
        id: "Đồng Tháp",
        name: "Đồng Tháp",
        population: 4370046,
        area: 5938.64,
        note: "Sáp nhập Tiền Giang và Đồng Tháp",
    },
    { id: "Cà Mau", name: "Cà Mau", population: 2606672, area: 7942.39, note: "Sáp nhập Bạc Liêu và Cà Mau" },
    { id: "An Giang", name: "An Giang", population: 4952238, area: 9888.9, note: "Sáp nhập Kiên Giang và An Giang" },
];

export const ADMIN_SIDEBAR_MENU_ITEMS = [
    { label: "Trang chủ", icon: IoMdHome, href: "/admin/dashboard" },
    { label: "Đơn hàng", icon: TiDropbox, href: "/admin/orders" },
    {
        label: "Sản phẩm",
        icon: IoBook,
        href: "#",
        submenu: [
            { label: "Kho sản phẩm", href: "/admin/products" },
            { label: "Kho hàng", href: "/admin/products/inventory" },
            { label: "Đơn đặt hàng", href: "/admin/products/purchase-orders" },
            { label: "Thẻ quà tặng", href: "/admin/products/gift-cards" },
        ],
    },
    { label: "Khách hàng", icon: IoPeople, href: "/admin/customers" },
    { label: "Marketing", icon: IoPricetag, href: "/admin/marketing" },
    { label: "Giảm giá", icon: RiDiscountPercentFill, href: "/admin/discounts" },
    { label: "Nội dung", icon: FaImage, href: "/admin/content" },
    { label: "Thống kê", icon: SiSimpleanalytics, href: "/admin/analytics" },
];

export const ANY_SETTINGS = [{ label: "Cài đặt", icon: IoSettings, href: "/admin/settings" }];
