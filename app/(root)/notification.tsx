import {Image, ScrollView, Text, TouchableOpacity, View} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {router} from "expo-router";
import icons from "@/constants/icons";

const Notifications = () => {


    return (
        <SafeAreaView className="h-full bg-white">
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerClassName="pb-32 px-7"
            >
                <View className="flex flex-row items-center justify-between mt-5">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="flex flex-row bg-primary-200 rounded-full size-11 items-center justify-center"
                    >
                        <Image source={icons.backArrow} className="size-5" />
                    </TouchableOpacity>

                    <Text className="text-base items-center font-rubik-medium text-black-300">
                        Notifications
                    </Text>

                    <TouchableOpacity
                        className="flex flex-row bg rounded-full size-11 items-center justify-center"
                    >
                    </TouchableOpacity>

                </View>

                <View className="flex items-center my-5 border-t pt-50 border-primary-200">
                    <Text className="text-2xl font-rubik-bold mt-2">
                        No Notifications Yet
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default Notifications;