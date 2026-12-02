import { count, eq, and, desc } from "drizzle-orm";
import { db } from "../db/index.ts";
import { collections, flashCards } from "../db/schema.ts";
export class CollectionRepository {
    async findAllByUserId(userId: number) {
        const AllCollection = await db.select(
            {
                id: collections.id,
                title: collections.title,
                createdAt: collections.created_at,
                user_id: collections.user_id,
                cardCount: count(flashCards.id)
            }
        )
            .from(collections)
            .leftJoin(flashCards, eq(collections.id, flashCards.collection_id))
            .where(eq(collections.user_id, userId))
            .groupBy(collections.id)
            .orderBy(desc(collections.created_at))
        if (!AllCollection) {
            throw new Error("Failed to get collections")
        }
        return AllCollection
    }
    async findCollectionById(collectionId: number, userId: number) {
        const [collection] = await db
            .select({
                id: collections.id,
                title: collections.title,
                created_at: collections.created_at,
                cardCount: count(flashCards.id)
            })
            .from(collections)
            .leftJoin(
                flashCards,
                eq(collections.id, flashCards.collection_id)
            )
            .where(
                and(
                    eq(collections.user_id, userId),
                    eq(collections.id, collectionId)
                )
            )
            .groupBy(collections.id);
        return collection;
    }
    async createCollection(title: string, userId: number) {
        const [newCollection] = await db.insert(collections).values({
            title: title,
            user_id: userId,
        }).returning()
        if (!newCollection) {
            throw new Error("Failed to create collection");
        }
        return newCollection;
    }
    async updateCollection(collectionId: number, title: string, userId: number) {
        const [updated] = await db.update(collections)
            .set({
                title: title,
            })
            .where(
                and(
                    eq(collections.id, collectionId),
                    eq(collections.user_id, userId)
                )
            )
            .returning();
        if (!updated) {
            throw new Error("Failed to update collection");
        }
        const [result] = await db.select({
            cardCount: count(flashCards.id)
        })
            .from(flashCards)
            .where(eq(flashCards.collection_id, collectionId));
        if (!result) {
            throw new Error("Failed to Select countCard");
        }
        return {
            updated,
            cardCount: result.cardCount
        };
    }
    async deleteCollection(collectionId: number, userId: number) {
        const [deletedCollection] = await db
            .delete(collections)
            .where(
                and(
                    eq(collections.user_id, userId),
                    eq(collections.id, collectionId)
                )
            )
            .returning();
        if (!deletedCollection) {
            throw new Error("Failed to delete Collection")
        }
        return deletedCollection;
    }
}