"use client"
import dynamic from "next/dynamic";
const NOSSR=dynamic(()=>import("./components/QRCafe"),{ssr:false})
export default function Home() {
  return (
    <NOSSR/>
  );
}
