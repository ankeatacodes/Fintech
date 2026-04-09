
'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'

/*
 * Google Translate Widget Component
 *
 * This component injects the Google Translate script and initializes the widget.
 * It is designed to be invisible (via CSS) but functional.
 * The actual translation triggering happens by setting the 'googtrans' cookie
 * and reloading the page, which is handled in the LanguageContext.
 */

declare global {
    interface Window {
        google: any;
        googleTranslateElementInit: () => void;
    }
}

export function GoogleTranslate() {
    const [isScriptLoaded, setIsScriptLoaded] = useState(false)

    useEffect(() => {
        window.googleTranslateElementInit = () => {
            // @ts-ignore
            new window.google.translate.TranslateElement(
                {
                    pageLanguage: 'en',
                    autoDisplay: false,
                },
                'google_translate_element'
            );
        };
    }, []);

    return (
        <>
            <div id="google_translate_element" className="google-translate-container w-full h-full"></div>
            <Script
                src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
                onLoad={() => setIsScriptLoaded(true)}
                strategy="afterInteractive"
            />
        </>
    )
}
