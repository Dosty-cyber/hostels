import {View, TouchableOpacity, Text} from "react-native";
import { useAuth } from "@/context/auth";
import { Image } from "react-native";
import icons from "@/constants/icons";
import React from "react";

export function SignInWithAppleButton() {
    const { signInWithAppleWebBrowser } = useAuth();

    return (
        <TouchableOpacity
            onPress={signInWithAppleWebBrowser}
            className="bg-black shadow-md shadow-zinc-300 rounded-full w-full py-4 mt-5"
        >
            <View className="flex flex-row items-center justify-center">
                <Image
                    source={icons.apple}
                    className="w-5 h-5"
                    resizeMode="contain"
                />
                <Text className="text-lg font-rubik-medium text-white ml-2">
                    Continue with Apple
                </Text>
            </View>
        </TouchableOpacity>
    );
}