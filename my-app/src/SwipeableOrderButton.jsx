import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
const SERVER_API = import.meta.env.VITE_SERVER_API;
/**
 * A React component that provides a swipeable button for placing an order.
 * The button can be dragged to the right to complete an action, and it resets automatically after completion.
 *
 * @param {Function} setOrderList - A function to update the order list.
 * @param {Function} clearUserName - A function to clear the username after the order is placed.
 * @author Garry Peter Thompson
 */
function SwipeableOrderButton({ setOrderList, clearUserName, setSelectedTable, setPhoneNumber, setCustomerID, data }) {
    const [isDragging, setIsDragging] = useState(false);
    const [position, setPosition] = useState(0);
    const [completed, setCompleted] = useState(false);

    const buttonRef = useRef(null);
    const containerRef = useRef(null);
    const maxPosition = useRef(0);

    useEffect(() => {
        if (containerRef.current && buttonRef.current) {
            maxPosition.current = containerRef.current.clientWidth - buttonRef.current.offsetWidth;
        }
    }, []);

    const handleStart = (e) => {
        setIsDragging(true);
    };

    const handleMove = (e) => {
        if (isDragging && !completed) {
            const clientX = e.touches ? e.touches[0].clientX : e.clientX; // Support for both touch and mouse
            const containerRect = containerRef.current.getBoundingClientRect();
            const newPosition = Math.max(0, Math.min(clientX - containerRect.left - buttonRef.current.offsetWidth / 2, maxPosition.current));
            setPosition(newPosition);

            if (newPosition >= maxPosition.current) {
                setCompleted(true);
                placeOrder(data);
            }
        }
    };

    const handleEnd = () => {
        if (!completed) {
            setPosition(0);
        }
        setIsDragging(false);
    };

    const placeOrder = (data) => {
        axios.post(SERVER_API + 'cashier/addOrder', data)
            .then(() => {
                console.log('Order placed successfully!');
            })
            .catch((error) => {
                console.error(error);
            });

        setOrderList([]);
        clearUserName('');
        setSelectedTable('Choose a Table');
        setPhoneNumber('xxx-xxx-xxxx');
        setCustomerID(1);

        setTimeout(() => {
            setPosition(0);
            setCompleted(false);
        }, 1000);
    };

    const progress = Math.min(100, (position / maxPosition.current) * 100);

    return (
        <div className="w-full max-w-md mx-auto p-4">
            <div
                ref={containerRef}
                className="relative h-16 rounded-full overflow-hidden shadow-md"
                onMouseMove={handleMove}
                onMouseUp={handleEnd}
                onMouseLeave={handleEnd}
                onTouchMove={handleMove} // Add touch support
                onTouchEnd={handleEnd} // Add touch support
                style={{
                    background: `linear-gradient(to right, rgb(3, 87, 38) ${progress}%, rgb(3, 87, 38) ${progress}%)`,
                    backgroundColor: 'rgb(3, 87, 38)',
                }}
            >
                <div className="absolute inset-0 flex items-center justify-between px-16 pointer-events-none">
                    <span className={`font-medium transition-colors ${progress > 50 ? 'text-white' : 'text-white'}`}>
                        {completed ? 'Order Placed!' : 'Swipe to Place Order'}
                    </span>
                </div>

                <button
                    ref={buttonRef}
                    className={`absolute top-2 left-0 h-12 w-12 rounded-full bg-white shadow-lg flex items-center justify-center cursor-grab transition-transform ${isDragging ? 'cursor-grabbing' : ''}`}
                    style={{ transform: `translateX(${position}px)` }}
                    onMouseDown={handleStart}
                    onTouchStart={handleStart} // Add touch support
                    disabled={completed}
                >
                    <svg
                        className="h-6 w-6 text-emerald-700"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                </button>
            </div>
        </div>
    );
}

export default SwipeableOrderButton;