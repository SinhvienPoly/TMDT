import { cn } from "@/lib/utils";
import { PiSpinnerGapThin } from "react-icons/pi";

const CustomLoading = () => {
    return (
        <div
            className={cn(
                "fixed inset-0 z-10 rounded-md flex justify-center items-center",
                "bg-zinc-200/60 dark dark:bg-zinc-800/60",
            )}
        >
            <PiSpinnerGapThin className="animate-spin text-white dark:text-black" size={36} />
        </div>
    );
};

export default CustomLoading;
