import { RoomCard, type RoomDoc } from '@/components/Cards'
import NoResults from '@/components/NoResults'
import RoomsFilters from '@/components/RoomsFilters'
import icons from '@/constants/icons'
import { getRoomsByProperty } from '@/lib/appwrite'
import { useAppwrite } from '@/lib/useAppwrite'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useMemo } from 'react'
import { ActivityIndicator, FlatList, Image, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const Reserve = () => {
  const params = useLocalSearchParams<{ propertyId?: string; filter?: string }>()
  const propertyId = useMemo(() => {
    const raw = params.propertyId
    return Array.isArray(raw) ? raw[0] || '' : raw || ''
  }, [params.propertyId])
  const filter = useMemo(() => {
    const raw = params.filter
    return Array.isArray(raw) ? raw[0] || 'All' : raw || 'All'
  }, [params.filter])

  const { data: rooms, loading, error } = useAppwrite<
    RoomDoc[],
    { propertyId: string; filter: string }
  >({
    fn: getRoomsByProperty as unknown as (p: {
      propertyId: string
      filter: string
    }) => Promise<RoomDoc[]>,
    params: { propertyId, filter },
    skip: !propertyId,
  })

  return (
    <SafeAreaView className="h-full bg-white">
      <FlatList
        data={rooms ?? []}
        keyExtractor={(item, index) => item.$id || item.id || item._id || `${index}`}
        renderItem={({ item }) => (
          <RoomCard item={item} propertyId={propertyId} />
        )}
        ItemSeparatorComponent={() => <View className="h-3" />}
        contentContainerClassName="pb-32 px-5"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" className="text-primary-300 mt-8" />
          ) : (
            <NoResults />
          )
        }
        ListHeaderComponent={
          <View className="mb-4">
            <View className="flex-row items-center justify-between mt-5">
              <TouchableOpacity
                onPress={() => router.back()}
                className="bg-primary-200 rounded-full size-11 items-center justify-center"
              >
                <Image source={icons.backArrow} className="size-5" />
              </TouchableOpacity>
            </View>

            <Text className="text-2xl font-rubik-bold text-black-300 mt-5">
              Choose your preferred room
            </Text>

            <View className="mt-5">
              <RoomsFilters />
              <Text className="text-base font-rubik-medium text-black-300 mt-5">
                Found {rooms?.length ?? 0} Rooms
              </Text>
            </View>

            {!propertyId ? (
              <Text className="mt-3 text-red-500 font-rubik">
                No property id provided.
              </Text>
            ) : null}
            {error ? (
              <Text className="mt-3 text-red-500 font-rubik">{error}</Text>
            ) : null}
          </View>
        }
      />
    </SafeAreaView>
  )
}

export default Reserve
