export const getData = (r) => r?.data?.content ?? r?.data ?? [];
export const money = (n) => new Intl.NumberFormat('vi-VN').format(n || 0);
export const courseImage = (url) => url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=80';
export const initials = (name='HV') => name.split(' ').slice(-2).map(x=>x[0]).join('').toUpperCase();
