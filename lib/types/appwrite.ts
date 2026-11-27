import { Models } from 'react-native-appwrite';

interface CustomDocument extends Models.Document {
    name: string;
    image: string;
    rating: Number;
    address: string;
    price: number;
}