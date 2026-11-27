import { BlurView } from "expo-blur";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import images from "@/constants/images";
import { getAgentByProperty } from "@/lib/appwrite";
import { useAppwrite } from "@/lib/useAppwrite";

type AgentDoc = {
  $id?: string;
  name?: string;
  avatar?: string;
  image?: string;
  photo?: string;
  phone?: string;
  phoneNumber?: string;
  mobile?: string;
};


const Contact = () => {
  const params = useLocalSearchParams<{ propertyId?: string }>();
  const propertyId = useMemo(() => {
    const raw = params.propertyId;
    return Array.isArray(raw) ? raw[0] || "" : raw || "";
  }, [params.propertyId]);

  const { data: agent, loading } = useAppwrite<AgentDoc | null, { propertyId: string }>({
    fn: getAgentByProperty as unknown as (p: {
      propertyId: string;
    }) => Promise<AgentDoc | null>,
    params: { propertyId },
    skip: !propertyId,
  });

  const avatarUri = agent?.avatar || agent?.image || agent?.photo;
  const phone = agent?.phone || agent?.phoneNumber || agent?.mobile;

  const handleCall = async () => {
    if (!phone) {
      Alert.alert("Unavailable", "This agent does not have a phone number yet.");
      return;
    }

    const tel = `tel:${String(phone).replace(/\s+/g, "")}`;
    const supported = await Linking.canOpenURL(tel);
    if (!supported) {
      Alert.alert("Unable to call", "Calling is not available on this device.");
      return;
    }
    await Linking.openURL(tel);
  };


  
  const sheetHeight = Math.round(Dimensions.get("window").height / 3);

  return (
    <View className="flex-1 justify-end">
      <TouchableOpacity className="flex-1" activeOpacity={1} onPress={() => router.back()} />
      <BlurView
        intensity={35}
        style={{ height: sheetHeight }}
        className="overflow-hidden rounded-t-[28px] px-6 pt-3 pb-4"
      >
        <Text className="pt-3 text-black text-3xl font-rubik-bold text-center">
          Welcome!
        </Text>
        <Text className="text-black/80 text-base font-rubik text-center mt-2">
          Contact your hostel Agent for inquiries
        </Text>

        {loading ? (
          <ActivityIndicator size="small" className="text-primary-300 my-4" />
        ) : (
          <View className="items-center mt-3">
            <Image
              source={avatarUri ? { uri: avatarUri } : images.avatar}
              className="size-14 rounded-full"
            />
            <Text className="text-black text-base font-rubik-medium mt-2">
              {agent?.name || "Hostel Agent"}
            </Text>
            <Text className="text-black/70 text-xs font-rubik text-center mt-1 px-4">
              We look forward in meeting you.
            </Text>
          </View>
        )}

        <TouchableOpacity
          disabled={!phone}
          onPress={handleCall}
          className="mt-4 w-3/4 self-center items-center 
          justify-center rounded-full py-3 bg-primary-300"
          style={{ opacity: phone ? 1 : 0.5 }}
        >
          <Text className="text-white text-base font-rubik-bold">Call now</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()} className="mt-2 items-center py-1">
          <Text className="text-black/70 text-sm font-rubik-medium">Cancel</Text>
        </TouchableOpacity>
      </BlurView>
    </View>
  );
};

export default Contact;