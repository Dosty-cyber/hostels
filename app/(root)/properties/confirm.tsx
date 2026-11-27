import React, { useMemo } from 'react'
import { View, Text, TouchableOpacity, ActivityIndicator, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import icons from '@/constants/icons'
import { useAppwrite } from '@/lib/useAppwrite'
import { getBookingById } from '@/lib/appwrite'

interface BookingDoc {
  $id?: string
  userId?: string
  propertyId?: string
  roomId?: string
  roomType?: string
  bedCount?: number
  guestCount?: number
  checkIn?: string
  checkOut?: string
  status?: string
  guestName?: string
  guestEmail?: string
  guestPhone?: string
}

const ConfirmReservation = () => {
  const params = useLocalSearchParams<{ bookingId?: string }>()
  const bookingId = useMemo(() => params.bookingId || '', [params.bookingId])

  const { data: booking, loading, error } = useAppwrite<BookingDoc, { bookingId: string}>({
    fn: getBookingById as unknown as (p: { bookingId: string }) => Promise<BookingDoc>,
    params: { bookingId },
    skip: !bookingId,
  })

  return (
    <SafeAreaView className="h-full bg-white">
      <View className="px-5">
        <View className="flex flex-row items-center justify-between mt-5">
          <TouchableOpacity onPress={() => router.back()} className="flex flex-row bg-primary-200 rounded-full size-11 items-center justify-center">
            <Image source={icons.backArrow} className="size-5" />
          </TouchableOpacity>
            <View className="flex flex-row items-center justify-center mr-7">
                <Text className="text-2xl font-rubik-extrabold text-black-300">Reservation Confirmed</Text>

            </View>
            <Text>
            </Text>
          </View>

        <View className="mt-8">
          <Text className="text-sm font-rubik text-black-200 mt-1">Your booking was created. A confirmation will be sent via email/SMS.</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" className="text-primary-300 mt-6" />
        ) : error ? (
          <Text className="text-red-500 font-rubik mt-6">{String(error)}</Text>
        ) : booking ? (
          <View className="mt-6 p-4 bg-white rounded-2xl shadow-lg shadow-black-100/20">
            <Text className="text-base font-rubik-bold text-black-300">Booking ID</Text>
            <Text className="text-sm font-rubik text-black-200 mb-2">{booking.$id}</Text>

            <Text className="text-base font-rubik-bold text-black-300">Room Type</Text>
            <Text className="text-sm font-rubik text-black-200 mb-2">{booking.roomType || booking.roomId}</Text>

            <Text className="text-base font-rubik-bold text-black-300">Dates</Text>
            <Text className="text-sm font-rubik text-black-200 mb-2">{booking.checkIn} → {booking.checkOut}</Text>

            <Text className="text-base font-rubik-bold text-black-300">Guests</Text>
            <Text className="text-sm font-rubik text-black-200 mb-2">Beds: {booking.bedCount} • Guests: {booking.guestCount}</Text>

            <Text className="text-base font-rubik-bold text-black-300">Contact</Text>
            <Text className="text-sm font-rubik text-black-200">{booking.guestName}</Text>
            <Text className="text-sm font-rubik text-black-200">{booking.guestEmail}</Text>
            {booking.guestPhone ? <Text className="text-sm font-rubik text-black-200">{booking.guestPhone}</Text> : null}
          </View>
        ) : (
          <Text className="text-black-300 font-rubik mt-6">No booking found.</Text>
        )}

        <View className="mt-8 gap-3">
          <TouchableOpacity onPress={() => router.push('/')} className="w-full items-center justify-center rounded-xl px-4 py-3 bg-green-500">
            <Text className="text-base font-rubik-bold text-white">Go Home</Text>
          </TouchableOpacity>
          {booking?.propertyId ? (
            <TouchableOpacity onPress={() => router.push(`/properties/${booking.propertyId}`)} className="w-full items-center justify-center rounded-xl px-4 py-3 bg-primary-300">
              <Text className="text-base font-rubik-bold text-white">View Property</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  )
}

export default ConfirmReservation
