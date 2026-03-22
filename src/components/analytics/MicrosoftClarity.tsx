"use client";

import Script from "next/script";

const MicrosoftClarity = ({ nonce }: { nonce?: string }) => {
  const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
  const isEnabled = process.env.NEXT_PUBLIC_ENABLE_CLARITY;

  if (!isEnabled) {
    return null;
  }

  return (
    <Script id="clarity-script" strategy="afterInteractive" nonce={nonce}>
      {`
        (function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            t.setAttribute("nonce", "${nonce || ""}");
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");
      `}
    </Script>
  );
};

export default MicrosoftClarity;
