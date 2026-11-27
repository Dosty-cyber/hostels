import icons from "@/constants/icons";
import images from "@/constants/images";
import { getRoomsCountByProperty } from "@/lib/appwrite";
import { useAppwrite } from "@/lib/useAppwrite";
import { router } from "expo-router";
import { Image, Text, TouchableOpacity, View, } from "react-native";
import { Models } from "react-native-appwrite";

interface Props extends Models.Document{
    item: any;
    onPress?: () => void;
}


export const FeaturedCard = ({ item, onPress }: Props) => {
    const { image, rating, name, address, $id, } = item || {};
    const { data: roomsCount, loading: roomsCountLoading } = useAppwrite<number, { propertyId: string}>({
        fn: getRoomsCountByProperty as unknown as (p: { propertyId: string}) => Promise<number>,
        params: { propertyId: $id },
        skip: !$id,
    });

    return (
        <TouchableOpacity
            onPress={onPress}
            className="flex flex-col items-start w-60 h-80 relative"
        >
            <Image source={{ uri: image }} className="size-full rounded-2xl" />

            <Image
                source={images.cardGradient}
                className="size-full rounded-2xl absolute bottom-0"
            />

            <View className="flex flex-row items-center bg-white/90 px-3 py-1.5 rounded-full absolute top-5 right-5">
                <Image source={icons.star} className="size-3.5" />
                <Text className="text-xs font-rubik-bold text-primary-300 ml-1">
                    {rating}
                </Text>
            </View>

            <View className="flex flex-col items-start absolute bottom-5 inset-x-5">

                <Text className="text-base font-rubik text-white" numberOfLines={1}>
                    {address}
                </Text>

                <View className="flex flex-row items-center justify-between w-full">
                    <Text
                        className="text-xl font-rubik-extrabold text-white"
                        numberOfLines={1}
                    >
                        {name}
                    </Text>
                    <TouchableOpacity
                        onPress={() => router.push('/saved')}>
                        <Image
                            source={icons.heart}
                            className="size-5"
                        />
                    </TouchableOpacity>
                </View>

                <Text className="text-xs font-rubik text-white mt-1">
                    {roomsCountLoading ? 'Loading rooms…' : `${roomsCount ?? 0} Room${(roomsCount ?? 0) === 1 ? '' : 's'}`}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

export const Card = ({ item, onPress }: Props) => {
    const { image, rating, name, address, $id } = item || {};
    const { data: roomsCount, loading: roomsCountLoading } = useAppwrite<number, { propertyId: string}>({
        fn: getRoomsCountByProperty as unknown as (p: { propertyId: string}) => Promise<number>,
        params: { propertyId: $id },
        skip: !$id,
    });

    return (
        <TouchableOpacity
            className="flex-1 w-full mt-4 px-3 py-4 rounded-lg bg-white shadow-lg shadow-black-100/70 relative"
            onPress={onPress}
        >
            <View className="flex flex-row items-center absolute px-2 top-5 right-5 bg-white/90 p-1 rounded-full z-50">
                <Image source={icons.star} className="size-2.5" />
                <Text className="text-xs font-rubik-bold text-primary-300 ml-0.5">
                    {rating}
                </Text>
            </View>

            <Image source={{ uri: image }} className="w-full h-40 rounded-lg" />

            <View className="flex flex-col mt-2">
                <View className="flex flex-row items-center justify-between mt-2">
                    <Text className="text-base font-rubik-bold text-black-300">
                        {name}
                    </Text>
                </View>
                <Text className="text-xs font-rubik text-black-100">
                    {address}
                </Text>
                <Text className="text-xs font-rubik-medium text-black-300 mt-1">
                    {roomsCountLoading ? 'Loading rooms…' : `${roomsCount ?? 0} Room${(roomsCount ?? 0) === 1 ? '' : 's'}`}
                </Text>
            </View>
        </TouchableOpacity>
    );
};


// Room shape from Appwrite (defensive optional fields)
export interface RoomDoc {
    $id?: string;
    id?: string;
    _id?: string;
    roomType?: string;
    room_type?: string;
    type?: string;
    price?: number;
    roomNumber?: string | number;
    bedCount?: number;
    totalbeds?: number;
    booked_beds?: number;
    beds_booked?: number;
    roomCode?: string;
    viewType?: string;
    properties?: string | { $id?: string };
}

const computeBedsLeft = (room: RoomDoc) => {
    const total = (room.bedCount ?? room.totalbeds ?? 0) as number;
    const booked = (room.booked_beds ?? room.beds_booked ?? 0) as number;
    const left = Math.max(total - booked, 0);
    return { total, booked, left };
};

const formatRoomType = (value?: string) => {
    if (!value) return "Room";
    if (value === "All" || value === "Others" || value === "Other") return value;
    // "2in1" -> "2 in 1"
    const match = value.match(/^(\d)\s*in\s*(\d)$/i) || value.match(/^(\d)in(\d)$/i);
    if (match) return `${match[1]} in ${match[2]}`;
    return value;
};

type RoomCardProps = {
    item: RoomDoc;
    propertyId?: string;
};

export const RoomCard = ({ item, propertyId: propertyIdProp }: RoomCardProps) => {
    const { total, left } = computeBedsLeft(item);
    const canBook = left > 0;
    const price = item.price;
    const roomId = item.$id || item.id || item._id || "";
    const propertyId =
        propertyIdProp ||
        (typeof item.properties === "string"
            ? item.properties
            : item.properties?.$id || "");
    const roomType = formatRoomType(item.roomType || item.room_type || item.type);
    const title = [item.roomCode, item.roomNumber].filter(Boolean).join(" ") || roomType;
    const subtitle = item.viewType;

    const handleBook = () => {
        if (!canBook || !roomId || !propertyId) return;
        router.push({
            pathname: "/properties/contact",
            params: { propertyId: String(propertyId) },
        });
    };

    return (
        <View className="w-full rounded-2xl bg-white px-4 py-4 shadow-lg shadow-black-100/70 border border-primary-100">
            <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1 pr-2">
                    <Text className="text-xs font-rubik-medium text-primary-300 uppercase">
                        {roomType}
                    </Text>
                    <Text
                        className="text-xl font-rubik-bold text-black-300 mt-1"
                        numberOfLines={1}
                    >
                        {title}
                    </Text>
                    {subtitle ? (
                        <Text
                            className="text-sm font-rubik text-black-200 mt-1"
                            numberOfLines={1}
                        >
                            {subtitle}
                        </Text>
                    ) : null}
                    
                </View>

                <View className="flex-col items-end justify-between gap-3">
                    <View
                        className={`px-3 py-1.5 rounded-full ${
                            canBook ? "bg-green-500/15" : "bg-black-100"
                        }`}
                    >
                        <Text
                            className={`text-xs font-rubik-bold ${
                                canBook ? "text-green-700" : "text-black-200"
                            }`}
                        >
                            {canBook ? 'Open' : 'Full'}
                        </Text>
                    </View>
                    
                    {price ? (
                        <Text 
                            className="text-xl font-rubik-medium text-black-300 mt-2"
                        >
                            GHS {price}
                        </Text>
                    ) : null}
                </View>
            </View>

            <View className="flex-row items-center mt-4 pt-3 border-t border-primary-100">
                <Image source={icons.bed} className="size-5" />
                <Text className="text-sm font-rubik-medium text-black-300 ml-2">
                    <Text className="font-rubik-bold text-primary-300">{left}</Text>
                    {" of "}
                    {total} beds available
                </Text>
            </View>

            <TouchableOpacity
                disabled={!canBook || !roomId || !propertyId}
                onPress={handleBook}
                className={`mt-4 w-full items-center justify-center rounded-xl px-4 py-3 ${
                    canBook ? "bg-primary-300" : "bg-black-100"
                }`}
            >
                <Text
                    className={`text-base font-rubik-bold ${
                        canBook ? "text-white" : "text-black-200"
                    }`}
                >
                    {canBook ? "Call to Book" : "No Beds Available"}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export const renderRoomCard = ({
    item,
}: {
    item: RoomDoc;
}) => <RoomCard item={item} />;
