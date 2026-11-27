import {
    Client,
    Account,
    Databases,
    OAuthProvider,
    Avatars,
    Query,
    ID,
} from "react-native-appwrite";
import * as Linking from "expo-linking";
import { openAuthSessionAsync } from "expo-web-browser";

export const config = {
    platform: "com.asuming.hostels",
    endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
    projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
    databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID,
    galleriesCollectionId:
    process.env.EXPO_PUBLIC_APPWRITE_GALLERIES_COLLECTION_ID,
    reviewsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_REVIEWS_COLLECTION_ID,
    agentsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_AGENTS_COLLECTION_ID,
    propertiesCollectionId:
    process.env.EXPO_PUBLIC_APPWRITE_PROPERTIES_COLLECTION_ID,
    roomsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_ROOMS_COLLECTION_ID,
    bookingsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_BOOKINGS_COLLECTION_ID,
    bucketId: process.env.EXPO_PUBLIC_APPWRITE_BUCKET_ID,
};

export const client = new Client();
client
    .setEndpoint(config.endpoint!)
    .setProject(config.projectId!)
    .setPlatform(config.platform!);

export const avatar = new Avatars(client);
export const account = new Account(client);
export const databases = new Databases(client);

async function fetchGooglePhotoUrl(accessToken?: string) {
    if (!accessToken) return null;

    try {
        const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!response.ok) return null;

        const profile = await response.json();
        return typeof profile?.picture === "string" ? profile.picture : null;
    } catch {
        return null;
    }
}

async function saveGoogleAvatar(accessToken?: string) {
    const picture = await fetchGooglePhotoUrl(accessToken);
    if (!picture) return null;

    const current = await account.get();
    await account.updatePrefs({
        ...current.prefs,
        avatar: picture,
    });
    return picture;
}

export async function login() {
    try {
        const redirectUri = Linking.createURL("/");

        const response = await account.createOAuth2Token(
            OAuthProvider.Google,
            redirectUri,
            redirectUri,
            ["openid", "profile", "email"]
        );
        if (!response) throw new Error("Create OAuth2 token failed");

        const browserResult = await openAuthSessionAsync(
            response.toString(),
            redirectUri
        );
        if (browserResult.type !== "success")
            throw new Error("Create OAuth2 token failed");

        const url = new URL(browserResult.url);
        const secret = url.searchParams.get("secret")?.toString();
        const userId = url.searchParams.get("userId")?.toString();
        if (!secret || !userId) throw new Error("Create OAuth2 token failed");

        // Appwrite blocks createSession while another session is active.
        try {
            await account.deleteSession("current");
        } catch {
            // No active session — ignore.
        }

        const session = await account.createSession(userId, secret);
        if (!session) throw new Error("Failed to create session");

        await saveGoogleAvatar(session.providerAccessToken);

        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

export async function logout() {
    try {
        const result = await account.deleteSession("current");
        return result;
    } catch (error) {
        console.error(error);
        return false;
    }
}


export async function getCurrentUser() {
    try {
        const result = await account.get();
        if (!result.$id) return result;

        const savedAvatar = (result.prefs as { avatar?: string } | undefined)?.avatar;
        let googleAvatar = savedAvatar;

        if (!googleAvatar) {
            try {
                const session = await account.getSession("current");
                googleAvatar = (await saveGoogleAvatar(session.providerAccessToken)) ?? undefined;
            } catch {
                // Session may not expose a Google token — fall back to initials.
            }
        }

        const initialsAvatar = avatar.getInitialsURL(result.name).toString();

        return {
            ...result,
            avatar: googleAvatar || initialsAvatar,
        };
    } catch (error) {
        return null;
    }
}

export async function getLatestProperties() {
    try {
        const result = await databases.listDocuments(
            config.databaseId!,
            config.propertiesCollectionId!,
            [Query.orderAsc("$createdAt"), Query.limit(5)]
        );

        return result.documents;
    } catch (error) {
        console.error(error);
        return [];
    }
}

export async function getProperties({
                                        filter,
                                        query,
                                        limit,
                                    }: {
    filter: string;
    query: string;
    limit?: number;
}) {
    try {
        const buildQuery = [Query.orderDesc("$createdAt")];

        if (filter && filter !== "All")
            buildQuery.push(Query.equal("type", filter));

        if (query)
            buildQuery.push(
                Query.or([
                    Query.search("name", query),
                    Query.search("address", query),
                    Query.search("type", query),
                ])
            );

        if (limit) buildQuery.push(Query.limit(limit));

        const result = await databases.listDocuments(
            config.databaseId!,
            config.propertiesCollectionId!,
            buildQuery
        );

        return result.documents;
    } catch (error) {
        console.error(error);
        return [];
    }
}

// write function to get property by id
export async function getPropertyById({ id }: { id: string }) {
    if (!id) {
        throw new Error("Missing property id");
    }
    try {
        const property = await databases.getDocument(
            config.databaseId!,
            config.propertiesCollectionId!,
            id
        );
        return property;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export async function getAgentByProperty({ propertyId }: { propertyId: string }) {
    if (!propertyId) {
        throw new Error("Missing property id");
    }

    try {
        const property = await getPropertyById({ id: propertyId });
        const related =
            (property as any).agent ??
            (property as any).agents ??
            (property as any).agentId;

        const relatedDoc = Array.isArray(related) ? related[0] : related;
        if (relatedDoc && typeof relatedDoc === "object" && relatedDoc.$id) {
            if (relatedDoc.name || relatedDoc.phone || relatedDoc.avatar) {
                return relatedDoc;
            }
        }

        const agentId =
            typeof relatedDoc === "string"
                ? relatedDoc
                : relatedDoc?.$id;

        if (agentId) {
            return await databases.getDocument(
                config.databaseId!,
                config.agentsCollectionId!,
                agentId
            );
        }

        try {
            const byRelation = await databases.listDocuments(
                config.databaseId!,
                config.agentsCollectionId!,
                [Query.equal("properties", propertyId), Query.limit(1)]
            );
            if (byRelation.documents[0]) return byRelation.documents[0];
        } catch {
            // Attribute may be named differently.
        }

        try {
            const byPropertyId = await databases.listDocuments(
                config.databaseId!,
                config.agentsCollectionId!,
                [Query.equal("propertyId", propertyId), Query.limit(1)]
            );
            return byPropertyId.documents[0] ?? null;
        } catch {
            return null;
        }
    } catch (error) {
        console.error(error);
        return null;
    }
}

export async function getGalleries({
                                        filter,
                                        query,
                                        limit,
                                    }: {
    filter: string;
    query: string;
    limit?: number;
}) {
    try {
        const buildQuery = [Query.orderDesc("$createdAt")];

        if (filter && filter !== "All")
            buildQuery.push(Query.equal("type", filter));

        if (query)
            buildQuery.push(
                Query.or([
                    Query.search("name", query),
                    Query.search("address", query),
                    Query.search("type", query),
                ])
            );

        if (limit) buildQuery.push(Query.limit(limit));

        const result = await databases.listDocuments(
            config.databaseId!,
            config.galleriesCollectionId!,
            buildQuery
        );

        return result.documents;
    } catch (error) {
        console.error(error);
        return [];
    }
}

export async function getRoomsByProperty({
    propertyId,
    limit,
    filter,
}: {
    propertyId: string;
    limit?: number;
    filter?: string;
}) {
    try {
        // Rooms link to a property via the "properties" relationship attribute
        const buildQuery = [
            Query.equal("properties", propertyId),
            Query.orderAsc("roomType"),
        ];

        if (filter && filter !== "All") {
            buildQuery.push(Query.equal("roomType", filter));
        }
        if (limit) buildQuery.push(Query.limit(limit));

        const result = await databases.listDocuments(
            config.databaseId!,
            config.roomsCollectionId!,
            buildQuery
        );
        return result.documents;
    } catch (error) {
        console.error(error);
        return [];
    }
}

// Returns the number of rooms linked to a property
export async function getRoomsCountByProperty({ propertyId }: { propertyId: string }) {
    try {
        const result = await databases.listDocuments(
            config.databaseId!,
            config.roomsCollectionId!,
            [Query.equal("properties", propertyId), Query.limit(1)]
        );
        // Some SDKs return total, fallback to documents length if not available
        // @ts-ignore
        const total = (result as any).total ?? result.documents?.length ?? 0;
        return total as number;
    } catch (error) {
        console.error(error);
        return 0;
    }
}

// Fetch a single room by id
export async function getRoomById({ roomId }: { roomId: string }) {
    if (!roomId) {
        throw new Error("Missing room id");
    }
    try {
        const doc = await databases.getDocument(
            config.databaseId!,
            config.roomsCollectionId!,
            roomId
        );
        return doc;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

// List bookings for a user (optional helper)
export async function getBookingsByUser({ userId }: { userId: string }) {
    try {
        const res = await databases.listDocuments(
            config.databaseId!,
            config.bookingsCollectionId!,
            [Query.equal("userId", userId), Query.orderDesc("$createdAt")]
        );
        return res.documents;
    } catch (error) {
        console.error(error);
        return [];
    }
}

export type CreateBookingInput = {
    bookingId?: string;
    userId: string;
    propertyId: string;
    roomId: string;
    roomType?: string;
    roomNumber?: string | number; // optional; will be computed from room if absent
    bedCount: number; // number of beds to reserve
    guestCount?: number;
    checkIn?: string; // ISO string
    checkOut?: string; // ISO string
    status?: string; // e.g., pending/confirmed
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
};

// Create a booking with a simple availability check (client-side)
export async function createBooking(payload: CreateBookingInput) {
    try {
        // 1) Fetch room for availability
        const room = await getRoomById({ roomId: payload.roomId });
        const total = (room.bedCount ?? room.total_beds ?? room.beds_total ?? 0) as number;
        const booked = (room.booked_beds ?? room.beds_booked ?? 0) as number;
        const left = Math.max(total - booked, 0);
        if (payload.bedCount > left) {
            throw new Error("Not enough beds available");
        }

        // 2) Create a booking document
        // Ensure required presentation fields exist
        const roomNumberStr = String(
            (room as any).roomNumber ?? payload.roomNumber ?? (room as any).roomType ?? (room as any).room_type ?? (room as any).type ?? payload.roomType ?? 'Room'
        );
        // Normalize roomType to match Appwrite enum
        const allowedRoomTypes = new Set(["1in1","2in1","3in1","4in1","5in1","6in1","Others","All"]);
        const rawRoomType = String(
            (room as any).roomType ?? (room as any).room_type ?? payload.roomType ?? (room as any).type ?? ''
        );
        const normalizedRoomType = (() => {
            const trimmed = rawRoomType.trim();
            if (allowedRoomTypes.has(trimmed)) return trimmed;
            const canonical = trimmed.toLowerCase().replace(/\s|-/g, '');
            const map: Record<string, string> = {
                '1in1': '1in1',
                '2in1': '2in1',
                '3in1': '3in1',
                '4in1': '4in1',
                '5in1': '5in1',
                '6in1': '6in1',
                'others': 'Others',
                'all': 'All',
            };
            return map[canonical] ?? 'Others';
        })();

        const result = await databases.createDocument(
            config.databaseId!,
            config.bookingsCollectionId!,
            payload.bookingId || ID.unique(),
            {
                userId: payload.userId,
                propertyId: payload.propertyId,
                roomId: payload.roomId,
                roomNumber: roomNumberStr,
                roomType: normalizedRoomType,
                bedCount: payload.bedCount,
                guestCount: payload.guestCount,
                checkIn: payload.checkIn,
                checkOut: payload.checkOut,
                status: payload.status ?? "pending",
                guestName: payload.guestName,
                guestEmail: payload.guestEmail,
                guestPhone: payload.guestPhone,
                createdAt: new Date().toISOString(),
            }
        );

        // 3) Optionally update room booked_beds here if rules allow (server function recommended)
        // await databases.updateDocument(...)

        // 4) Fire-and-forget confirmation notifications (stubs)
        try { await sendConfirmationEmail(result); } catch {}
        try { await sendConfirmationSMS(result); } catch {}

        return result;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

// Placeholder stubs; replace with Appwrite Functions or third-party integrations
export async function sendConfirmationEmail(_booking: any) {
    console.log("[email] confirmation queued", _booking?.$id);
    return true;
}
export async function sendConfirmationSMS(_booking: any) {
    console.log("[sms] confirmation queued", _booking?.$id);
    return true;
}

export async function getBookingById({ bookingId }: { bookingId: string }) {
    if (!bookingId) {
        throw new Error("Missing booking id");
    }
    try {
        const doc = await databases.getDocument(
            config.databaseId!,
            config.bookingsCollectionId!,
            bookingId
        );
        return doc;
    } catch (error) {
        console.error(error);
        throw error;
    }
}
