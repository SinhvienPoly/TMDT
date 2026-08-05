import React, { Dispatch, Fragment, SetStateAction, useState } from "react";
import Image from "next/image";

import { useResponsive } from "@/hooks/use-responsive";
import { Field, FieldLabel } from "./ui/field";
import { cn } from "@/lib/utils";
import { Checkbox } from "./ui/checkbox";

type RenderImageSelectedProps = {
    data: Set<string>;
    setState: Dispatch<SetStateAction<Set<string>>>;
};

const RenderImageSelected = ({ data, setState }: RenderImageSelectedProps) => {
    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set([]));

    const breakpoints = useResponsive([426, 768]);

    const handleCheckbox = (public_id: string, checked: boolean) => {
        const newSelected = new Set(selectedRows);

        if (checked) {
            newSelected.add(public_id);
        } else {
            newSelected.delete(public_id);
        }

        setSelectedRows(newSelected);
    };

    const handleDeleteSelectedRows = () => {
        const result = data.difference(selectedRows);

        setState(result);
    };

    return (
        <Fragment>
            {selectedRows.size > 0 && (
                <button
                    type="button"
                    onClick={handleDeleteSelectedRows}
                    className={cn("absolute", "right-0 top-0", "text-red-500 underline text-sm cursor-pointer")}
                >
                    Loại bỏ
                </button>
            )}

            {data.size > 0 &&
                [...data].map((img, index) => (
                    <Field
                        className={cn(
                            "overflow-hidden w-full h-full relative",
                            "border border-primary/30 rounded pt-1",
                            {
                                // "": breakpoints !== 0,
                                // "": breakpoints === 0,
                            },
                        )}
                        key={index}
                        orientation="horizontal"
                    >
                        <Checkbox
                            onCheckedChange={(checked) => handleCheckbox(img, checked === true)}
                            checked={selectedRows.has(img)}
                            className="absolute top-2 left-2"
                            id={img}
                            name={img}
                        />
                        <FieldLabel className="flex-col" htmlFor={img}>
                            <Image
                                id={img}
                                className={cn("", "object-cover w-25 h-25")}
                                width={102}
                                height={102}
                                alt={img}
                                src={img}
                            />
                        </FieldLabel>
                    </Field>
                ))}
        </Fragment>
    );
};

export default RenderImageSelected;
