import { Fragment } from "react";
import Link from "next/link";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

type HeadingBagdeProps = {
    paths?: string[];
};

const HeadingBagde = ({ paths }: HeadingBagdeProps) => {
    return (
        <Breadcrumb>
            <BreadcrumbList>
                {paths?.map((path, idx) => {
                    const title = path.split("/").at(-1);
                    const isLast = idx === paths.length - 1;

                    return (
                        <Fragment key={idx}>
                            <BreadcrumbItem>
                                <BreadcrumbLink asChild>
                                    <Link className="capitalize" href={path}>
                                        {title}
                                    </Link>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            {isLast ? null : <BreadcrumbSeparator />}
                        </Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
};

export default HeadingBagde;
