import { cn } from "@/lib/utils";
import { ReactNode } from "react";

type CardWapperProps = { children: ReactNode };

const CardWapper = ({ children }: CardWapperProps) => {
    return (
        <div className={cn("bg-white dark:bg-zinc-900 ring-1 ring-gray-300 dark:ring-gray-600 rounded-sm p-4")}>
            {children}
        </div>
    );
};

export default CardWapper;
