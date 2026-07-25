export type Category = {
    id: string;
    label: string;
    children?: Category[];
};
