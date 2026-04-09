import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function PromoCodeInput({ onApply, currentPromo }: { onApply: (code: string | null) => void, currentPromo?: string }) {
    const [code, setCode] = useState(currentPromo || '');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ valid: boolean, message: string, discount?: number } | null>(null);

    const handleApply = async () => {
        if (!code.trim()) {
            onApply(null);
            setResult(null);
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('http://localhost:8080/api/fees/promo/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: code.trim() })
            });
            const data = await res.json();
            setResult(data);
            if (data.valid) {
                onApply(code.trim());
            } else {
                onApply(null);
            }
        } catch (err) {
            setResult({ valid: false, message: 'Failed to validate' });
            onApply(null);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setCode('');
        setResult(null);
        onApply(null);
    };

    return (
        <div className="space-y-2">
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={code}
                        onChange={(e) => {
                            setCode(e.target.value.toUpperCase());
                            setResult(null);
                        }}
                        placeholder="Promo Code"
                        className="w-full rounded-lg border border-gray-200 bg-white/50 pl-10 pr-4 py-2 text-sm uppercase placeholder:normal-case focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-gray-800 dark:bg-gray-900/50"
                        disabled={result?.valid}
                    />
                </div>
                {result?.valid ? (
                    <Button variant="outline" onClick={handleClear} className="w-24 border-red-200 text-red-600 hover:bg-red-50">
                        Clear
                    </Button>
                ) : (
                    <Button onClick={handleApply} disabled={!code.trim() || loading || result?.valid} className="w-24 bg-gray-900 text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900">
                        {loading ? '...' : 'Apply'}
                    </Button>
                )}
            </div>

            <AnimatePresence>
                {result && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`flex items-center gap-1.5 text-xs font-medium ${result.valid ? 'text-green-600' : 'text-red-500'}`}
                    >
                        {result.valid ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        {result.message} {result.valid && result.discount && `(${(result.discount * 100)}% off fees)`}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
