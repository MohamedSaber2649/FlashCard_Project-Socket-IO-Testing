import type { RequestHandler } from "express";
import { CollectionRepository } from "../Repositories/collection.repository.ts";
import { mapperCollectionToDTO } from "../lib/mappers.ts";
export class CollectionController {
    public collectionRepository: CollectionRepository
    constructor(collectionRepository: CollectionRepository) {
        this.collectionRepository = collectionRepository
    }
    findAllCollection: RequestHandler = async (req, res) => {
        // get the userId from user
        const userId = req.user.userId
        // get the collections from database
        const collections = await this.collectionRepository.findAllByUserId(userId);
        return res.status(200).json({ collections: collections.map((collection) => mapperCollectionToDTO({ ...collection, created_at: collection.createdAt })) })
    }
    findCollection: RequestHandler = async (req, res) => {
        // get the collectionId from params
        const collectionId = Number(req.params.collectionId)
        // get the user id
        const userId = req.user.userId;
        // check if exist or not
        const existingCollection = await this.collectionRepository.findCollectionById(collectionId, userId);
        if (!existingCollection) {
            return res.status(404).json({ error: "Collection not found" })
        }
        return res.status(200).json({ collection: mapperCollectionToDTO({ ...existingCollection, user_id: userId }) })
    }
    createCollection: RequestHandler = async (req, res) => {
        // get the data from body
        const { title } = req.body
        // get the user id
        const userId = req.user.userId
        // crate the collection in database
        const createCollection = await this.collectionRepository.createCollection(title, userId);
        return res.status(201).json({
            collection: mapperCollectionToDTO({
                ...createCollection,
                cardCount: 0
            })
        })
    }
    updateCollection: RequestHandler = async (req, res) => {
        // get the data from body
        const { title } = req.body;
        //get the id from prams
        const collectionId = Number(req.params.collectionId)
        // get the user id
        const userId = req.user.userId
        const updated = await this.collectionRepository.updateCollection(collectionId, title, userId);
        return res.status(200).json({ collection: mapperCollectionToDTO({ ...updated.updated, cardCount: updated.cardCount }) });
    }
    deleteCollection: RequestHandler = async (req, res) => {
        //get the userId from user
        const userId = req.user.userId
        //get the id from prams
        const collectionId = Number(req.params.collectionId)
        // remove the collection from database
        const removeCollection = await this.collectionRepository.deleteCollection(collectionId, userId);
        if (!removeCollection) {
            return res.status(404).json({
                error: "Collection not found to delete"
            })
        }
        return res.status(200).json({ ok: true })
    }
}