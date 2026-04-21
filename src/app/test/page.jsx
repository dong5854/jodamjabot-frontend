"use client";
import { useState } from "react";
import { FormSelect } from "@/components/common/FormControls";

export default function TestPage() {
    const [val, setVal] = useState({});
    
    const handleChange = (e) => {
        console.log("handleChange called with:", e.target.name, e.target.value);
        setVal(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
        <div className="p-10">
            <h1 className="text-xl mb-4">Select Test</h1>
            <FormSelect 
                label="메뉴 종류"
                name="menuType"
                value={val.menuType}
                onChange={handleChange}
                placeholder="메뉴를 선택하세요"
                options={[
                    { value: "한식", label: "한식" },
                    { value: "중식", label: "중식" }
                ]}
            />
            <div className="mt-4">
                Current value: {val.menuType || "None"}
            </div>
        </div>
    );
}
