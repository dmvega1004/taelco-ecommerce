import Navbar from "@/components/store/Navbar";
import Footer from "@/components/store/Footer";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import CookieConsent from "@/components/ui/CookieConsent";
import React from "react";

export default function StorefrontLayout({
    children,
}:{
    children: React.ReactNode;
}){
    return(
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar/>
            <main className="flex-grow">
                {children}
            </main>
            <Footer/>
            <WhatsAppButton/>
            <CookieConsent/>
        </div>
    );
}