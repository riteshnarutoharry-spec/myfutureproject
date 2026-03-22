export const clamp = (num: number, min: number, max: number) =>
    Math.min(Math.max(num, min), max);

export const calcDiscount = (ptr: number, specialPrice: number) =>
    ptr > 0 ? +(((ptr - specialPrice) / ptr) * 100).toFixed(2) : 0;

export const calcSpecialPrice = (ptr: number, discount: number) =>
    ptr > 0 ? +(ptr - (ptr * discount) / 100).toFixed(2) : 0;
