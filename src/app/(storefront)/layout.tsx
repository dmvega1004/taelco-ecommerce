import Navbar from "@/components/store/Navbar";
import React from "react";

export default function StorefrontLayout({
    children,
}:{
    children: React.ReactNode;
}){
    return(
        <div className="min-h-screen flex-col bg-slate-50">
            <Navbar/>
            <main className="flex-grow">
                {children}
            </main>
        </div>
    );
}