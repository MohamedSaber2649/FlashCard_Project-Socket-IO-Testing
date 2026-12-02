import { collections, flashCards, users } from "../db/schema.ts"
import type { CollectionDto, UserDto, FlashcardDto } from "../shared/types.ts";
type userType = typeof users.$inferSelect;
// Converts a database user record into a UserDTO for API responses.
export function mapperUserToDTO(user: userType): UserDto {
    return {
        id: user.id,
        email: user.email,
        createdAt: user.created_at.toISOString()
    }
}
type collectionType = typeof collections.$inferSelect & { cardCount: number };
export function mapperCollectionToDTO(collection: collectionType): CollectionDto {
    return {
        id: collection.id,
        userId: collection.user_id,
        title: collection.title,
        cardCount: collection.cardCount,
        createdAt: collection.created_at.toISOString(),
    }
}

type flashCardType = typeof flashCards.$inferSelect
export function mapperFlashCardToDTO(flashCard: flashCardType): FlashcardDto {
    return {
        id: flashCard.id,
        collectionId: flashCard.collection_id,
        frontText: flashCard.front_text,
        frontImageUrl: flashCard.front_image_path ? `/uploads/${flashCard.front_image_path}` : null,
        backText: flashCard.back_text,
        backImageUrl: flashCard.back_image_path ? `/uploads/${flashCard.back_image_path}` : null,
        createdAt: flashCard.created_at.toISOString(),
        updatedAt: flashCard.updated_at.toISOString()
    }
}