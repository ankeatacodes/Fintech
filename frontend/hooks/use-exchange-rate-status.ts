import { useState, useEffect } from 'react';

export function useExchangeRateStatus() {
    const [status, setStatus] = useState<any>({});

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const res = await fetch('http://localhost:8080/api/rates/cache-status');
                if (res.ok) {
                    const data = await res.json();
                    setStatus(data);
                }
            } catch (err) {
                console.error("Failed to fetch rate status", err);
            }
        };

        fetchStatus();
        const interval = setInterval(fetchStatus, 30000); // 30s
        return () => clearInterval(interval);
    }, []);

    const getPairStatus = (from: string, to: string) => {
        const key = `${from.toUpperCase()}_${to.toUpperCase()}`;
        return status[key] || { ageSeconds: 0, isStale: false };
    };

    return { getPairStatus, cacheStatus: status };
}
