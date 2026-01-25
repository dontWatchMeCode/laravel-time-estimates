import { useState, useEffect, useCallback } from 'react';

export function useIdleDetection(idleThresholdMs = 30000) {
    const [isIdle, setIsIdle] = useState(false);
    const [lastActivity, setLastActivity] = useState(Date.now());

    const handleActivity = useCallback(() => {
        setLastActivity(Date.now());
        setIsIdle(false);
    }, []);

    useEffect(() => {
        const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];

        events.forEach((event) => {
            window.addEventListener(event, handleActivity);
        });

        const intervalId = setInterval(() => {
            const timeSinceLastActivity = Date.now() - lastActivity;
            if (timeSinceLastActivity >= idleThresholdMs && !isIdle) {
                setIsIdle(true);
            }
        }, 1000);

        return () => {
            events.forEach((event) => {
                window.removeEventListener(event, handleActivity);
            });
            clearInterval(intervalId);
        };
    }, [idleThresholdMs, lastActivity, isIdle, handleActivity]);

    return { isIdle, lastActivity };
}
