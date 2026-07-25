import { PiSpinnerGapLight } from "react-icons/pi";
const SimpleLoadingPage = () => {
    return (
        <div className="h-[calc(100vh-200px)] flex justify-center items-center">
            <PiSpinnerGapLight size={36} className="animate-spin" />
        </div>
    );
};

export default SimpleLoadingPage;
