export enum ATTRIBUTE_VALUE {
    STRING = "string",
    NUMBER = "number",
    BOOLEAN = "boolean",
}

export type VariantAttribute = {
    id: number;
    name: string;
    value: string;
    type: ATTRIBUTE_VALUE;
};
