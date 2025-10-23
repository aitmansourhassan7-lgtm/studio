"use client";

import { useEffect, useState } from "react";

export function Footer() {
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="p-6 border-t border-border/50 mt-auto">
      <div className="container mx-auto text-center text-sm text-muted-foreground">
        &copy; {year} SocialBoost. All Rights Reserved.
      </div>
    </footer>
  );
}
