"use client";

import dynamic from "next/dynamic";

const PortfolioClient = dynamic(() => import("../App"), { ssr: false });

export default PortfolioClient;
