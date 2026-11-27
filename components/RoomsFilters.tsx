import React, { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Text, ScrollView, TouchableOpacity } from "react-native";

import { rooms_types } from "@/constants/data";

const RoomsFilters = () => {
    const params = useLocalSearchParams<{ filter?: string }>();
    const [selectedRoomType, setSelectedRoomType] = useState(
        params.filter || "All"
    );

    const handleCategoryPress = (room_type: string) => {
        if (selectedRoomType === room_type) {
            setSelectedRoomType("");
            router.setParams({ filter: "" });
            return;
        }

        setSelectedRoomType(room_type);
        router.setParams({ filter: room_type });
    };

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-3 mb-2"
        >
            {rooms_types.map((item, index) => (
                <TouchableOpacity
                    onPress={() => handleCategoryPress(item.room_type)}
                    key={index}
                    className={`flex flex-col items-start mr-4 px-4 py-2 rounded-full ${
                        selectedRoomType === item.room_type
                            ? "bg-primary-300"
                            : "bg-primary-100 border border-primary-200"
                    }`}
                >
                    <Text
                        className={`text-sm ${
                            selectedRoomType === item.room_type
                                ? "text-white font-rubik-bold mt-0.5"
                                : "text-black-300 font-rubik"
                        }`}
                    >
                        {item.title}
                    </Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    );
};

export default RoomsFilters;
