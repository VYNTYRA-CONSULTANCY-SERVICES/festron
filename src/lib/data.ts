
import { PlaceHolderImages } from './placeholder-images';

export type Event = {
    id: string;
    title: string;
    description: string;
    date: string;
    location: string;
    imageUrl: string;
    imageHint: string;
    isFree: boolean;
    price?: number;
    qrCodeUrl?: string;
    category: 'Spiritual' | 'Cultural' | 'Technical';
};

export const UPI_QR_CODE = '/qr/upiqr.png';

const findImage = (id: string) => {
    const image = PlaceHolderImages.find(img => img.id === id);
    if (!image) {
        return { imageUrl: 'https://picsum.photos/seed/placeholder/600/400', imageHint: 'placeholder' };
    }
    return { imageUrl: image.imageUrl, imageHint: image.imageHint };
}

export const events: Event[] = [
    {
        id: '1',
        title: 'Saraswati Puja & Cultural Fest',
        description: 'Celebration of Goddess Saraswati with puja, bhajans, classical music, dance, and student performances.',
        date: '2025-12-25',
        location: 'College Auditorium / Temple Area',
        imageUrl: 'https://thumbs.dreamstime.com/b/happy-vasant-panchami-puja-happy-vasant-panchami-puja-greeting-card-post-poster-banner-flyer-maa-saraswati-pooja-357761661.jpg',
        imageHint: 'saraswati puja college celebration',
        isFree: true,
        category: 'Spiritual',
    },
    {
        id: '2',
        title: 'Ram Navami Celebration',
        description: 'A spiritual event including bhajan singing, short talks on Lord Ram’s life, and cultural programs.',
        date: '2026-01-02',
        location: 'Seminar Hall',
        imageUrl: 'https://t3.ftcdn.net/jpg/05/67/25/18/360_F_567251847_2fccdrSOEJriWe9B6aJOFMx8R3NfLZdI.jpg',
        imageHint: 'ram navami college event',
        isFree: true,
        category: 'Spiritual',
    },
    {
        id: '3',
        title: 'Janmashtami Celebration',
        description: 'Krishna-themed event with dance, skits, flute performances, and Dahi Handi competition.',
        date: '2026-01-12',
        location: 'Open Ground',
        imageUrl: 'https://img.freepik.com/premium-vector/happy-janmashtami-festival-celebration-greeting-card_1055-14785.jpg',
        imageHint: 'janmashtami college celebration',
        isFree: true,
        category: 'Spiritual',
    },
    {
        id: '4',
        title: 'DJ Night / Freshers Party',
        description:
            'High-energy DJ night with lights, music, and dance exclusively for college students.',
        date: '2026-01-20',
        location: 'College Ground / Auditorium',
        imageUrl:
            'https://www.desievite.com/thumb_img/invitation/thumb-fp4-thumb-105.jpg',
        imageHint: 'college dj night event',
        isFree: false,
        category: 'Cultural',
        price: 300,
        qrCodeUrl: '/qr/upiqr.png',
    },
    {
        id: '5',
        title: 'Navratri Garba Night',
        description:
            'Traditional Garba & Dandiya night with ethnic dress and live music.',
        date: '2026-01-28',
        location: 'Sports Ground',
        imageUrl:
            'https://img.freepik.com/premium-vector/garba-night-vector-illustration-invitation-card-design-festival-navratri_129020-519.jpg',
        imageHint: 'navratri garba college',
        isFree: false,
        category: 'Spiritual',
        price: 200,
        qrCodeUrl: '/qr/upiqr.png',
    },

];
