'use client';

import { useUser } from "../app/Provider";
import { useEffect, useState, Suspense } from "react";
import RouteTracker from "./analytics/RouteTracker";

export default function LayoutContent({ children }) {
  const { userData } = useUser();
  const [fontFamily, setFontFamily] = useState('Merriweather');

  useEffect(() => {


    
    if (userData?.user?.overallFont) {
      setFontFamily(userData.user.overallFont);
    }
  }, [userData]);

  return (
    <body className="font-serif antialiased" style={{ fontFamily: fontFamily }}>
      <Suspense fallback={null}>
        <RouteTracker />
      </Suspense>
      <main>{children}</main>
    </body>
  );
}
