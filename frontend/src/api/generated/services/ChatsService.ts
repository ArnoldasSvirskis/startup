/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ChatMessageResponse } from '../models/ChatMessageResponse';
import type { ChatThreadResponse } from '../models/ChatThreadResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ChatsService {
    /**
     * Returns a list of chats.
     * @param userId
     * @returns ChatThreadResponse OK
     * @throws ApiError
     */
    public static listChats(
        userId?: string,
    ): CancelablePromise<Array<ChatThreadResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/v1/chats/list',
            query: {
                'userId': userId,
            },
        });
    }
    /**
     * Returns the messages for a specific chat.
     * @param threadId
     * @param userId
     * @returns ChatMessageResponse OK
     * @throws ApiError
     */
    public static getMessages(
        threadId: string,
        userId?: string,
    ): CancelablePromise<Array<ChatMessageResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/v1/chats/{threadId}/messages',
            path: {
                'threadId': threadId,
            },
            query: {
                'userId': userId,
            },
            errors: {
                400: `Bad Request`,
            },
        });
    }
}
