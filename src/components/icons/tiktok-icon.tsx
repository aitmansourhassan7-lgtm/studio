import * as React from "react";

const TikTokIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={24}
        height={24}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
    >
        <path d="M21 8.25c0-2.485-2.015-4.5-4.5-4.5S12 5.765 12 8.25v7.5a4.5 4.5 0 1 0 4.5 4.5" />
    </svg>
);

export default TikTokIcon;
