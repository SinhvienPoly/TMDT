import { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type CustomTooltipProps = {
    children: ReactNode;
    content: string;
};

const CustomTooltip = ({ children, content }: CustomTooltipProps) => {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <button type="button" className="cursor-pointer p-1">
                    {children}
                </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="w-auto">
                <p>{content}</p>
            </TooltipContent>
        </Tooltip>
    );
};

export default CustomTooltip;
