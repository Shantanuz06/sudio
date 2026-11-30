import type * as types from './types.js';
import type { ConfigOptions, FetchResponse } from '@readme/api-core/types';
import APICore from '@readme/api-core';
import definition from '../openapi.json' with {
  type: 'json'
};

export default class SDK {
  core: APICore;

  constructor() {
    this.core = new APICore(definition, 'doubletick/2.0 (api/8.0.1)');
  }

  /**
   * Optionally configure various options that the SDK allows.
   *
   * @param config Object of supported SDK options and toggles.
   * @param config.timeout Override the default `fetch` request timeout of 30 seconds. This number
   * should be represented in milliseconds.
   */
  config(config: ConfigOptions) {
    this.core.setConfig(config);
  }

  /**
   * If the API you're using requires authentication you can supply the required credentials
   * through this method and the library will magically determine how they should be used
   * within your API request.
   *
   * With the exception of OpenID and MutualTLS, it supports all forms of authentication
   * supported by the OpenAPI specification.
   *
   * @example <caption>HTTP Basic auth</caption>
   * sdk.auth('username', 'password');
   *
   * @example <caption>Bearer tokens (HTTP or OAuth 2)</caption>
   * sdk.auth('myBearerToken');
   *
   * @example <caption>API Keys</caption>
   * sdk.auth('myApiKey');
   *
   * @see {@link https://spec.openapis.org/oas/v3.0.3#fixed-fields-22}
   * @see {@link https://spec.openapis.org/oas/v3.1.0#fixed-fields-22}
   * @param values Your auth credentials for the API; can specify up to two strings or numbers.
   */
  auth(...values: string[] | number[]) {
    this.core.setAuth(...values);
    return this;
  }

  /**
   * If the API you're using offers alternate server URLs, and server variables, you can tell
   * the SDK which one to use with this method. To use it you can supply either one of the
   * server URLs that are contained within the OpenAPI definition (along with any server
   * variables), or you can pass it a fully qualified URL to use (that may or may not exist
   * within the OpenAPI definition).
   *
   * @example <caption>Server URL with server variables</caption>
   * sdk.server('https://{region}.api.example.com/{basePath}', {
   *   name: 'eu',
   *   basePath: 'v14',
   * });
   *
   * @example <caption>Fully qualified server URL</caption>
   * sdk.server('https://eu.api.example.com/v14');
   *
   * @param url Server URL
   * @param variables An object of variables to replace into the server URL.
   */
  server(url: string, variables = {}) {
    this.core.setServer(url, variables);
  }

  /**
   * Lists the connected WhatsApp channels assigned to you, with each channel's business
   * profile.
   *
   * ### Before you call
   * - Your account needs permission to view integrations.
   * - Optional: filter by `wabaNumber`. You can repeat it up to 50 times.
   *
   * ### How it works
   * - Returns `count` and `channels`. Each channel has `channelId`, `wabaNumber`,
   * `displayName`, `status` and `profile`.
   * - The `profile` contains `address`, `description`, `email`, `vertical`, `about`,
   * `websites` and `logo`.
   * - Only connected channels you are assigned to are included.
   * - Use `channelId` as the `integrationId` in **Update Channel Details**.
   *
   * ### Rate limit
   * - 1 request per second.
   *
   * @summary List Channel Details
   * @throws FetchError<401, types.ListChannelDetailsResponse401> Unauthorized
   * @throws FetchError<403, types.ListChannelDetailsResponse403> Forbidden
   * @throws FetchError<429, types.ListChannelDetailsResponse429> Too Many Requests: Rate Limit Exceeded
   */
  listChannelDetails(metadata?: types.ListChannelDetailsMetadataParam): Promise<FetchResponse<200, types.ListChannelDetailsResponseDto>> {
    return this.core.fetch('/organization/channel/profile', 'get', metadata);
  }

  /**
   * Updates the business profile of one WhatsApp channel.
   *
   * ### Before you call
   * - `integrationId` is required. It is the `channelId` from **List Channel Details**.
   * - Send at least one field: `displayName`, `address`, `description`, `email`, `vertical`,
   * `about`, `websites`, `logo` or `logoUrl`.
   * - Field limits:
   *   - `about`: 1–139 characters, without `~`, `*`, `_` or triple backticks.
   *   - `address`: up to 256 characters.
   *   - `description`: up to 512 characters.
   *   - `websites`: up to 2 full URLs.
   * - `vertical` must be one of the business categories shown in the dashboard.
   * - Send a logo as the binary `logo` field (`multipart/form-data`) or as `logoUrl` (an
   * https URL), not both.
   * - The logo must be a square JPG or PNG, up to 800KB and at most 640x640 pixels.
   * - Your account needs permission to add integrations and access to this channel.
   *
   * ### How it works
   * - The changes are sent to Meta. The response returns `status: SUCCESS` and the updated
   * `profile`.
   * - Returns 404 for an unknown channel, 409 if the channel is not connected and 403 if you
   * don't have access to it.
   *
   * ### Rate limit
   * - 60 requests per hour.
   * - 1 successful update per channel per hour.
   *
   * @summary Update Channel Details
   * @throws FetchError<400, types.UpdateChannelDetailsResponse400> Bad Request
   * @throws FetchError<401, types.UpdateChannelDetailsResponse401> Unauthorized
   * @throws FetchError<403, types.UpdateChannelDetailsResponse403> Forbidden
   * @throws FetchError<404, types.UpdateChannelDetailsResponse404> Not Found
   * @throws FetchError<409, types.UpdateChannelDetailsResponse409> Conflict
   * @throws FetchError<422, types.UpdateChannelDetailsResponse422> Unprocessable Entity
   * @throws FetchError<429, types.UpdateChannelDetailsResponse429> Too Many Requests
   */
  updateChannelDetails(body: types.UpdateChannelDetailsDto): Promise<FetchResponse<200, types.UpdateChannelDetailsResponseDto>> {
    return this.core.fetch('/organization/channel/profile', 'patch', body);
  }

  /**
   * Sends one or more WhatsApp template messages in a single request, with positional
   * placeholder values.
   *
   * ### Before you call
   * - Send a `messages` array. Each item needs `content.templateName` and `content.language`
   * for a template on the sending number.
   * - Address each message with `to` (phone number with country code), `customerId`, or a
   * WhatsApp group's `groupId`.
   * - `from` is optional. If omitted, your primary connected WhatsApp number is used.
   * - `templateData.body.placeholders` is an array of strings, in order. Its length must
   * match the variables in the template body.
   * - If the template header has a variable, send `templateData.header` of the same `type`:
   * `placeholder` for TEXT, `mediaUrl` for IMAGE/VIDEO/DOCUMENT, plus `filename` for
   * DOCUMENT.
   * - If the template has a URL button with a variable, send a `URL` button in
   * `templateData.buttons`. Carousel templates take `templateData.cards`, each with a
   * `cardIndex`.
   *
   * ### How it works
   * - Each message is checked separately. One bad message does not fail the others.
   * - The response has one entry per message: `status` `ENQUEUED` with a `messageId`, or
   * `FAILED` with an `errorMessage`.
   * - Enqueued messages are sent in the background. Use the `messageId` with **Get Message
   * Status** to track delivery.
   * - Common failures: template name and language not found, no connected WhatsApp number
   * for `from`, group not found, placeholder count mismatch.
   *
   * @summary Send Whatsapp Template Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappTemplateResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappTemplateResponse401> Unauthorized
   */
  outgoingMessagesWhatsappTemplate(body: types.SendWhatsappTemplateMessagesDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/template', 'post', body);
  }

  /**
   * Sends one or more WhatsApp template messages, with placeholders passed as named
   * key-value pairs instead of positions.
   *
   * ### Before you call
   * - Send a `messages` array. Each item needs `from` (your connected WhatsApp number), `to`
   * (customer's phone number with country code), `content.templateName`, `content.language`
   * and `content.templateData`.
   * - To send to a WhatsApp group, pass `groupId` instead of `from` and `to`.
   * - Body placeholders are objects keyed by the template's variable names, e.g. `[{ "name":
   * "John" }]`. Provide every variable in the body.
   * - Placeholder values cannot contain newlines, tabs or more than 4 consecutive spaces.
   * - Media headers need a non-empty `mediaUrl`. Document headers also need `filename`.
   * - Carousel templates need `templateData.cards`. Each card's `cardIndex` must exist in
   * the template, starting at 0.
   *
   * ### How it works
   * - Each message is checked separately. One bad message does not fail the others.
   * - The response has one entry per message: `status` `ENQUEUED` with a `messageId`, or
   * `FAILED` with an `errorMessage`.
   * - Enqueued messages are sent in the background. Use the `messageId` with **Get Message
   * Status** to track delivery.
   * - The template must have a body or be a carousel template. Otherwise the message fails.
   *
   * @summary Send Whatsapp Template Message (V2)
   * @throws FetchError<400, types.OutgoingMessagesWhatsappTemplateV2Response400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappTemplateV2Response401> Unauthorized
   */
  outgoingMessagesWhatsappTemplateV2(body: types.SendWhatsappTemplateMessagesDtoV2): Promise<FetchResponse<201, types.SendWhatsappTemplateMessageResponseV2>> {
    return this.core.fetch('/v2/whatsapp/message/template', 'post', body);
  }

  /**
   * Sends a plain text message to a customer or WhatsApp group.
   *
   * ### Before you call
   * - Send `to` as the customer's phone number with country code (e.g. `+919999999999`), or
   * `customerId` for a customer without a phone number.
   * - `from` is optional: your connected WhatsApp number with country code. If omitted, a
   * connected number of your organisation is used.
   * - To send to a WhatsApp group, pass its `groupId` instead, and leave out `from` and
   * `to`.
   * - `content.text` is required and cannot be blank.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   * - `customData` (optional, string values only) is stored with the message and added to
   * its status and reply webhooks.
   *
   * ### How it works
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   * - If no customer exists for `to`, DoubleTick creates one and opens a chat for them.
   * - If your organisation's content policy blocks the text (e.g. private information), the
   * request is rejected.
   *
   * @summary Send Whatsapp Text Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappTextResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappTextResponse401> Unauthorized
   */
  outgoingMessagesWhatsappText(body: types.SendWhatsappTextMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/text', 'post', body);
  }

  /**
   * Sends a free-form text message to a customer whose 24-hour service window has closed,
   * without a pre-approved template.
   *
   * ### Before you call
   * - Direct Send must be provisioned and switched on for the sending WhatsApp number.
   * - `to` is required: the customer's phone number with country code. Direct Send is 1:1
   * only, so `groupId` is rejected.
   * - `from` is optional. If omitted, your organisation's default connected WhatsApp number
   * is used.
   * - `content.text` is required and cannot be blank.
   *
   * ### How it works
   * - If the customer's 24-hour window is still open, the message is sent as an ordinary
   * session message instead.
   * - Returns 422 `DIRECT_SEND_NOT_ELIGIBLE` when Direct Send is not provisioned, switched
   * off, or paused by Meta for the number.
   * - Fails if `from` is not one of your WhatsApp numbers or is disconnected.
   * - The response contains `recipient`, `status` and `messageId`. Use the `messageId` with
   * **Get Message Status**.
   *
   * ### Rate limit
   * - 500 requests per hour.
   *
   * @summary Send Whatsapp Direct Send Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappDirectSendResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappDirectSendResponse401> Unauthorized
   * @throws FetchError<404, types.OutgoingMessagesWhatsappDirectSendResponse404> No WhatsApp channel found for the given "from", or the organization has no connected
   * channel
   * @throws FetchError<412, types.OutgoingMessagesWhatsappDirectSendResponse412> The WhatsApp channel exists but is not connected
   * @throws FetchError<422, types.OutgoingMessagesWhatsappDirectSendResponse422> Direct Send is not available for this WhatsApp channel
   * @throws FetchError<429, types.OutgoingMessagesWhatsappDirectSendResponse429> Too Many Requests: Rate Limit Exceeded
   */
  outgoingMessagesWhatsappDirectSend(body: types.SendWhatsappDirectSendMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/direct-send', 'post', body);
  }

  /**
   * Returns the delivery timeline of a message you sent.
   *
   * ### Before you call
   * - Pass `messageId` as a query parameter: the UUID returned by the send message or send
   * template endpoints.
   *
   * ### How it works
   * - Returns `sentAt`, `deliveredAt`, `readAt`, `repliedAt` and `failedAt` as ISO
   * timestamps. A step that has not happened yet is `null`.
   * - If the message failed, `failedReason` and `errorCode` are included.
   * - Returns 404 if no message with this `messageId` exists in your organisation.
   *
   * ### Rate limit
   * - 1 request per second.
   *
   * @summary Get Message Status
   * @throws FetchError<400, types.GetMessageStatusResponse400> Incorrect payload
   * @throws FetchError<401, types.GetMessageStatusResponse401> Unauthorized
   * @throws FetchError<404, types.GetMessageStatusResponse404> No message found with this messageId
   * @throws FetchError<429, types.GetMessageStatusResponse429> Too Many Requests: Rate Limit Exceeded
   */
  getMessageStatus(metadata: types.GetMessageStatusMetadataParam): Promise<FetchResponse<200, types.MessageStatusResponse>> {
    return this.core.fetch('/whatsapp/message/status', 'get', metadata);
  }

  /**
   * Exports one customer's chat on a channel to an Excel file and emails it to the
   * organization owner.
   *
   * ### Before you call
   * - `customerPhoneNumber`, `wabaNumber`, `startDate`, `endDate` and `includeMedia` are
   * required.
   * - Dates use the `DD-MM-YYYY` format. The range can be at most 30 days.
   * - The organization owner must have an email address on their account.
   *
   * ### How it works
   * - This runs in the background. The call returns `success: true` and the file arrives by
   * email later.
   * - The email has a download link that is valid for 7 days.
   * - With `includeMedia: true`, the file includes links to media files.
   *
   * @summary Export Chats For a Customer For Given WabaNumber
   * @throws FetchError<400, types.ExportChatsToExcelResponse400> Incorrect payload
   * @throws FetchError<401, types.ExportChatsToExcelResponse401> Unauthorized
   */
  exportChatsToExcel(body: types.ExportChatsDto): Promise<FetchResponse<201, types.ExportChatsToExcelResponse201>> {
    return this.core.fetch('/export-chats', 'post', body);
  }

  /**
   * Returns your chat list (inbox), with optional filters and cursor-based pagination.
   *
   * ### Before you call
   * - Optional filters: `status`, `tags`, `wabaNumbers`, `handles` and `assignedUserPhone`.
   * - `tags`, `wabaNumbers` and `handles` are comma-separated lists.
   * - Use `assignedUserPhone=null` to get unassigned chats.
   * - `limit` can be 1–100. The default is 10.
   *
   * ### How it works
   * - To get the next page, send `nextChatId` and `nextChatTimestamp` from the previous
   * response's `paginationOptions`. Stop when `hasMoreChats` is false.
   * - If a channel or team-member filter matches nothing, the response is an empty list.
   * - Each chat includes `tagNames`, `customFields`, `assignedUserNumber` and `lastMessage`.
   * Internal IDs are left out.
   * - Values of custom fields that are hidden from your role are left out.
   *
   * @summary Fetch chat list (inbox)
   * @throws FetchError<400, types.GetChatListResponse400> Incorrect payload
   * @throws FetchError<401, types.GetChatListResponse401> Unauthorized
   */
  getChatList(metadata?: types.GetChatListMetadataParam): Promise<FetchResponse<200, types.GetChatListResponse200>> {
    return this.core.fetch('/chats', 'get', metadata);
  }

  /**
   * Returns the messages in the chat between one of your channels and a customer.
   *
   * ### Before you call
   * - `wabaNumber` and `customerNumber` are required.
   * - `startDate` and `endDate` are optional and use the `DD-MM-YYYY` format, in the
   * organization owner's timezone.
   *
   * ### How it works
   * - Messages are sorted newest first. All matching messages come back in one response,
   * with no pagination.
   * - Returns 404 if the channel number or the customer is not found.
   *
   * ### Rate limit
   * - 300 requests per minute.
   *
   * @summary Get chat messages for a customer of WABA number
   * @throws FetchError<400, types.GetChatMessagesResponse400> Incorrect payload
   * @throws FetchError<401, types.GetChatMessagesResponse401> Unauthorized
   * @throws FetchError<429, types.GetChatMessagesResponse429> Too Many Requests: Rate Limit Exceeded
   */
  getChatMessages(metadata: types.GetChatMessagesMetadataParam): Promise<FetchResponse<200, types.GetChatMessagesResponse200>> {
    return this.core.fetch('/chat-messages', 'get', metadata);
  }

  /**
   * Sends a video message to a customer or WhatsApp group from a URL you provide.
   *
   * ### Before you call
   * - Send `to` as the customer's phone number with country code (e.g. `+919999999999`), or
   * `customerId` for a customer without a phone number.
   * - `from` is optional: your connected WhatsApp number with country code. If omitted, a
   * connected number of your organisation is used.
   * - To send to a WhatsApp group, pass its `groupId` instead, and leave out `from` and
   * `to`.
   * - `content.mediaUrl` is required: a valid URL, up to 2048 characters. DoubleTick reads
   * the file's content type from this URL, so it must be publicly reachable.
   * - `content.caption` is optional, up to 3000 characters.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   *
   * ### How it works
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   * - If no customer exists for `to`, DoubleTick creates one and opens a chat for them.
   *
   * @summary Send Whatsapp Video Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappVideoResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappVideoResponse401> Unauthorized
   */
  outgoingMessagesWhatsappVideo(body: types.SendWhatsappVideoMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/video', 'post', body);
  }

  /**
   * Sends an audio message to a customer or WhatsApp group from a URL you provide.
   *
   * ### Before you call
   * - Send `to` as the customer's phone number with country code (e.g. `+919999999999`), or
   * `customerId` for a customer without a phone number.
   * - `from` is optional: your connected WhatsApp number with country code. If omitted, a
   * connected number of your organisation is used.
   * - To send to a WhatsApp group, pass its `groupId` instead, and leave out `from` and
   * `to`.
   * - `content.mediaUrl` is required: a valid URL, up to 2048 characters. DoubleTick reads
   * the file's content type from this URL, so it must be publicly reachable.
   * - `content.caption` is optional, up to 3000 characters.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   *
   * ### How it works
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   * - If no customer exists for `to`, DoubleTick creates one and opens a chat for them.
   *
   * @summary Send Whatsapp Audio Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappAudioResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappAudioResponse401> Unauthorized
   */
  outgoingMessagesWhatsappAudio(body: types.SendWhatsappAudioMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/audio', 'post', body);
  }

  /**
   * Sends an image message to a customer or WhatsApp group from a URL you provide.
   *
   * ### Before you call
   * - Send `to` as the customer's phone number with country code (e.g. `+919999999999`), or
   * `customerId` for a customer without a phone number.
   * - `from` is optional: your connected WhatsApp number with country code. If omitted, a
   * connected number of your organisation is used.
   * - To send to a WhatsApp group, pass its `groupId` instead, and leave out `from` and
   * `to`.
   * - `content.mediaUrl` is required: a valid URL, up to 2048 characters. DoubleTick reads
   * the file's content type from this URL, so it must be publicly reachable.
   * - `content.caption` is optional, up to 3000 characters.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   *
   * ### How it works
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   * - If no customer exists for `to`, DoubleTick creates one and opens a chat for them.
   *
   * @summary Send Whatsapp Image Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappImageResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappImageResponse401> Unauthorized
   */
  outgoingMessagesWhatsappImage(body: types.SendWhatsappImageMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/image', 'post', body);
  }

  /**
   * Sends a document message to a customer or WhatsApp group from a URL you provide.
   *
   * ### Before you call
   * - Send `to` as the customer's phone number with country code (e.g. `+919999999999`), or
   * `customerId` for a customer without a phone number.
   * - `from` is optional: your connected WhatsApp number with country code. If omitted, a
   * connected number of your organisation is used.
   * - To send to a WhatsApp group, pass its `groupId` instead, and leave out `from` and
   * `to`.
   * - `content.mediaUrl` is required: a valid URL, up to 2048 characters. DoubleTick reads
   * the file's content type from this URL, so it must be publicly reachable.
   * - `content.caption` is optional, up to 3000 characters.
   * - `content.filename` is optional, up to 240 characters. It is the file name the customer
   * sees.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   *
   * ### How it works
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   * - If no customer exists for `to`, DoubleTick creates one and opens a chat for them.
   *
   * @summary Send Whatsapp Document Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappDocumentResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappDocumentResponse401> Unauthorized
   */
  outgoingMessagesWhatsappDocument(body: types.SendWhatsappDocumentMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/document', 'post', body);
  }

  /**
   * Sends a location pin to a customer or WhatsApp group.
   *
   * ### Before you call
   * - Send `to` as the customer's phone number with country code (e.g. `+919999999999`), or
   * `customerId` for a customer without a phone number.
   * - `from` is optional: your connected WhatsApp number with country code. If omitted, a
   * connected number of your organisation is used.
   * - To send to a WhatsApp group, pass its `groupId` instead, and leave out `from` and
   * `to`.
   * - `content.latitude` (-90 to 90) and `content.longitude` (-180 to 180) are required.
   * - `content.name` and `content.address` are optional labels shown with the pin.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   *
   * ### How it works
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`. It also echoes the location you sent.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   * - If no customer exists for `to`, DoubleTick creates one and opens a chat for them.
   *
   * @summary Send Whatsapp Location Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappLocationResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappLocationResponse401> Unauthorized
   */
  outgoingMessagesWhatsappLocation(body: types.SendWhatsappLocationMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/location', 'post', body);
  }

  /**
   * Sends an interactive message with reply buttons or a single URL button.
   *
   * ### Before you call
   * - `from` (your connected WhatsApp number) is required, plus `to` (customer's phone
   * number with country code) or `customerId`. `groupId` is not supported.
   * - `content.body` is required, up to 1024 characters.
   * - Send exactly one of `content.buttons` (reply buttons, each with a unique `id` and a
   * `title`) or `content.ctaButton` (one URL button).
   * - `ctaButton.display_text` is up to 20 characters. `ctaButton.url` must start with
   * `http://` or `https://`.
   * - `content.header` is optional text, up to 60 characters, with no formatting characters
   * (`*`, `~`, ```` ``` ````).
   * - `content.footer` is optional, up to 60 characters.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   *
   * ### How it works
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   *
   * @summary Send Whatsapp Interactive Button Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappInteractiveResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappInteractiveResponse401> Unauthorized
   */
  outgoingMessagesWhatsappInteractive(body: types.SendWhatsappInteractiveMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/interactive', 'post', body);
  }

  /**
   * Sends an interactive message with an image, video or document header and reply buttons
   * or a URL button.
   *
   * ### Before you call
   * - `from` (your connected WhatsApp number) is required, plus `to` (customer's phone
   * number with country code) or `customerId`. `groupId` is not supported.
   * - `content.mediaUrl` (a valid URL) and `content.mediaType` (`image`, `video` or
   * `document`) are required. `content.fileName` is optional for documents.
   * - `content.body` is required, up to 1024 characters.
   * - Send exactly one of `content.buttons` (reply buttons, each with a unique `id` and a
   * `title`) or `content.ctaButton` (one URL button).
   * - `ctaButton.display_text` is up to 20 characters. `ctaButton.url` must start with
   * `http://` or `https://`.
   * - `content.footer` is optional, up to 60 characters.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   *
   * ### How it works
   * - DoubleTick reads the media's content type from `mediaUrl`, so the URL must be publicly
   * reachable.
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   *
   * @summary Send Whatsapp Interactive Media Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappInteractiveMediaResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappInteractiveMediaResponse401> Unauthorized
   */
  outgoingMessagesWhatsappInteractiveMedia(body: types.SendWhatsappInteractiveMediaMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/interactive/media', 'post', body);
  }

  /**
   * Sends an interactive carousel of 2 to 10 swipeable cards, each with an image or video
   * header and buttons.
   *
   * ### Before you call
   * - `from` (your connected WhatsApp number) is required, plus `to` (customer's phone
   * number with country code) or `customerId`. `groupId` is not supported.
   * - `content.body.text` is required, up to 1024 characters. It appears above the carousel.
   * - `content.cards` must have 2 to 10 cards. Each card needs a `header` of `type` `image`
   * or `video` with a public `link`.
   * - Card `body.text` is optional, up to 160 characters and 2 line breaks.
   * - Each card's `action` is either `cta_url` (one URL button, label up to 20 characters)
   * or `quick_reply` (1 or 2 buttons, titles up to 20 characters, ids up to 256).
   * - All cards must use the same action type and the same number of buttons.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   *
   * ### How it works
   * - DoubleTick reads each card's media content type from its link, so links must be
   * publicly reachable.
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   *
   * @summary Send Whatsapp Interactive Media Carousel Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappInteractiveMediaCarouselResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappInteractiveMediaCarouselResponse401> Unauthorized
   */
  outgoingMessagesWhatsappInteractiveMediaCarousel(body: types.SendWhatsappInteractiveMediaCarouselMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/interactive/media-carousel', 'post', body);
  }

  /**
   * Sends an interactive list message: a button that opens a menu of selectable rows grouped
   * into sections.
   *
   * ### Before you call
   * - `from` (your connected WhatsApp number) is required, plus `to` (customer's phone
   * number with country code) or `customerId`. `groupId` is not supported.
   * - `content.body` and `content.button` (the label of the menu button) are required.
   * - `content.sections` is required. Each section has an optional `title` and a `rows`
   * array; each row needs `id` and `title`, with an optional `description`.
   * - `content.header` and `content.footer` are optional text.
   * - `messageId` is optional. If you send it, it must be a UUID v4. If you don't,
   * DoubleTick generates one.
   *
   * ### How it works
   * - The button label, section titles and row titles are cut to 24 characters if longer.
   * - The message is queued for sending. The response contains `recipient`, `status` (`SENT`
   * or `FAILED`, with `errorMessage`) and `messageId`.
   * - Use the `messageId` with **Get Message Status** to check delivery and read status.
   *
   * @summary Send Whatsapp Interactive List Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappInteractiveListResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappInteractiveListResponse401> Unauthorized
   */
  outgoingMessagesWhatsappInteractiveList(body: types.SendWhatsappInteractiveListMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/interactive-list', 'post', body);
  }

  /**
   * Sends an order details (Review and Pay) message so the customer can review items and pay
   * inside WhatsApp.
   *
   * ### Before you call
   * - Send `to` as the customer's phone number with country code (e.g. `+919999999999`), or
   * `customerId` for a customer without a phone number.
   * - `from` is optional: your connected WhatsApp number with country code. If omitted, a
   * connected number of your organisation is used.
   * - `content.body` and `content.orderDetails` are required. `content.footer` is optional.
   * - `orderDetails.items` needs at least one item, each with `name` (up to 60 characters),
   * `amount` (readable price, e.g. `2.00`) and `quantity` (1 or more).
   * - Choose a payment method: `paymentLink`, `upiIntentLink`, or `configurationName` (a
   * payment configuration on your WhatsApp account). `configurationName` is required if
   * neither link is sent.
   * - `content.header.link` is optional and must point to an image.
   * - `referenceId` is optional, up to 35 characters of letters, digits, `_`, `.` or `-`.
   * `currency` defaults to `INR`.
   *
   * ### How it works
   * - Subtotal and total are calculated for you. Send readable amounts, not Meta's
   * value/offset format.
   * - If `referenceId` is omitted, one is generated. Keep it to send updates with **Send
   * Whatsapp Order Status Message**.
   * - If both links are sent, `paymentLink` takes precedence over `upiIntentLink`.
   * - The response contains the `messageId`. Use it with **Get Message Status**.
   *
   * @summary Send Whatsapp Order (Payment) Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappOrderResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappOrderResponse401> Unauthorized
   */
  outgoingMessagesWhatsappOrder(body: types.SendWhatsappOrderMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/order', 'post', body);
  }

  /**
   * Generates a CCAvenue UPI payment link for an order, optionally pre-filled with the
   * customer's billing details.
   *
   * ### Before you call
   * - `configurationName` must be a UPI payment configuration with CCAvenue credentials
   * attached.
   * - `items` is required, with at least one item. Each item has a `name` (up to 60
   * characters), a positive `amount` and an integer `quantity` (1 or more).
   * - `saleAmount`, `tax`, `shipping` and `discount` are optional.
   * - `referenceId` is optional (up to 35 characters). If you leave it out, one is generated
   * for you.
   * - `billing` is optional. Use it to pre-fill name, email, phone and address on the
   * payment page.
   *
   * ### How it works
   * - The amount charged is the sum of each item's price × quantity (using `saleAmount` when
   * set), plus `tax` and `shipping`, minus `discount`.
   * - Returns `paymentLink` and `referenceId`. No payment record is created yet.
   * - Send both values, with the same `items`, in **Send Whatsapp Order (Payment) Message**
   * so the payment can be tracked.
   * - Fails with 400 if the configuration is not a UPI configuration or is missing CCAvenue
   * credentials.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Generate CCAvenue Payment Link
   * @throws FetchError<400, types.GenerateCcavenuePaymentLinkResponse400> Incorrect payload
   * @throws FetchError<401, types.GenerateCcavenuePaymentLinkResponse401> Unauthorized
   * @throws FetchError<429, types.GenerateCcavenuePaymentLinkResponse429> Too Many Requests: Rate Limit Exceeded
   */
  generateCcavenuePaymentLink(body: types.GenerateCcAvenuePaymentLinkDto): Promise<FetchResponse<201, types.GenerateCcavenuePaymentLinkResponse201>> {
    return this.core.fetch('/ccavenue/payment-link', 'post', body);
  }

  /**
   * Sends an order status update for an order you sent earlier with **Send Whatsapp Order
   * (Payment) Message**.
   *
   * ### Before you call
   * - Send `to` as the customer's phone number with country code (e.g. `+919999999999`), or
   * `customerId` for a customer without a phone number.
   * - `from` is optional: your connected WhatsApp number with country code. If omitted, a
   * connected number of your organisation is used.
   * - `content.body` is required, up to 1024 characters. `content.footer` is optional.
   * - `content.orderStatus.referenceId` must be the reference ID of the original order.
   * - `content.orderStatus.status` is one of `pending`, `processing`, `partially_shipped`,
   * `shipped`, `completed`, `canceled`. `description` is optional.
   *
   * ### How it works
   * - The response contains the `messageId`. Use it with **Get Message Status**.
   *
   * @summary Send Whatsapp Order Status Message
   * @throws FetchError<400, types.OutgoingMessagesWhatsappOrderStatusResponse400> Incorrect payload
   * @throws FetchError<401, types.OutgoingMessagesWhatsappOrderStatusResponse401> Unauthorized
   */
  outgoingMessagesWhatsappOrderStatus(body: types.SendWhatsappOrderStatusMessageDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/whatsapp/message/order/status', 'post', body);
  }

  /**
   * Shows the "typing…" indicator to a customer in a 1:1 WhatsApp chat, as you would while
   * composing a reply.
   *
   * ### Before you call
   * - Send `wabaNumber` (your connected WhatsApp number) and `customerNumber` (the
   * customer's phone number). Both are required.
   * - A chat must already exist between that number and that customer, and the customer must
   * have messaged you.
   *
   * ### How it works
   * - The indicator is attached to the customer's most recent incoming message, which is
   * also marked as read.
   * - WhatsApp expires the indicator automatically after about 25 seconds, or as soon as you
   * send a message. Send this again to keep it visible for longer.
   * - The request returns as soon as it is accepted. The call to WhatsApp happens in the
   * background, so `success: true` does not confirm the customer saw it.
   * - Returns `success: false` if the customer has never messaged you, or if the number is
   * also used on the WhatsApp Business app.
   * - Returns 404 if the WhatsApp number, customer or chat is not found.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Show a typing indicator in a 1:1 WhatsApp conversation
   * @throws FetchError<429, types.InitiateWhatsappTypingIndicatorResponse429> Too Many Requests
   */
  initiateWhatsappTypingIndicator(body: types.InitiateWhatsappTypingIndicatorBodyParam): Promise<FetchResponse<200, types.InitiateWhatsappTypingIndicatorResponse200>> {
    return this.core.fetch('/channel/typing-indicator/initiate', 'post', body);
  }

  /**
   * Sends a plain text message to a customer on a connected Instagram account. For WhatsApp,
   * use **Send Whatsapp Text Message**.
   *
   * ### Before you call
   * - Set `channelType` to `INSTAGRAM`.
   * - `from` is your connected Instagram account's username and `to` is the customer's
   * username, both without the `@` (e.g. `acme.store`).
   * - The account must be connected and the customer must already exist in DoubleTick. This
   * API does not create customers.
   * - The customer must have messaged you in the last 24 hours.
   * - `content.text` is required and cannot be blank.
   *
   * ### How it works
   * - The message is queued for sending. A 200 confirms it was accepted, not delivered.
   * `status` is always `SENT`.
   * - The response contains `recipient` (the `to` you sent), `status` and the `messageId`
   * DoubleTick assigned.
   *
   * ### Rate limit
   * - 50 requests per second.
   *
   * @summary Send Instagram Text Message
   * @throws FetchError<400, types.OutgoingMessagesChannelTextResponse400> Missing or invalid `channelType`, `from`, `to` or `content.text`, or the 24-hour window
   * is closed (`Chat window is closed`)
   * @throws FetchError<401, types.OutgoingMessagesChannelTextResponse401> Missing or invalid API key
   * @throws FetchError<404, types.OutgoingMessagesChannelTextResponse404> No connected Instagram account found for `from`, or no customer found for `to`
   * @throws FetchError<429, types.OutgoingMessagesChannelTextResponse429> Too Many Requests. Retry after the number of seconds in the `Retry-After` header.
   */
  outgoingMessagesChannelText(body: types.OutgoingMessagesChannelTextBodyParam): Promise<FetchResponse<200, types.OutgoingMessagesChannelTextResponse200>> {
    return this.core.fetch('/channel/message/text', 'post', body);
  }

  /**
   * Send a WhatsApp template to every member of a broadcast group, or to a list of numbers
   * you pass in `to`.
   *
   * ### Before you call
   * - `content.templateName` and `content.language` must match a template that exists on the
   * sending number.
   * - `from` is optional: the WhatsApp number to send from, with country code. It must be
   * connected. If left out, your account's WhatsApp number is used.
   * - `groupName` is required. If no group has that name, a new group is created.
   * - Each `to` entry needs a `phone` with country code; `name` is optional.
   * - Placeholders you can use in `templateData`: `{{Name}}`, `{{Phone Number}}` and
   * `{{<Custom Field Name>}}` for customer-level custom fields. A custom field placeholder
   * only works correctly if that field is set for all customers in the group.
   * - Multi-select custom fields cannot be used as variables.
   *
   * ### How it works
   * - Numbers in `to` are saved as customers and added to the group, and the broadcast goes
   * to them. Invalid numbers are skipped.
   * - Without `to`, the broadcast goes to all current group members. An empty group is
   * rejected.
   * - The broadcast is queued. The response gives the broadcast's `messageId` and a
   * `status`.
   * - `messageId` is optional (UUID v4). Resending the same `messageId` returns the existing
   * broadcast instead of sending it again.
   *
   * @summary Send Template Whatsapp Message to Broadcast Group
   */
  sendBroadcastMessage(body: types.SendWhatsAppBroadcastRequestDto): Promise<FetchResponse<200, types.SendWhatsAppBroadcastResponseDto>> {
    return this.core.fetch('/whatsapp/message/broadcast', 'post', body);
  }

  /**
   * Creates a WhatsApp message template and submits it to Meta for approval.
   *
   * ### Before you call
   * - `name`: lowercase letters, numbers and underscores only, up to 512 characters.
   * - `language` and `category` (`MARKETING`, `UTILITY` or `AUTHENTICATION`) are required.
   * - `components.body.text` is required (up to 1024 characters); add `example` values for
   * any body variables.
   * - An `IMAGE`, `VIDEO` or `DOCUMENT` header needs `example.link` (a media URL).
   * - Carousel templates are `MARKETING` only: send `body` + `carousel.cards` (1–10 cards);
   * top-level `header`, `footer` and `buttons` are not allowed.
   * - Each card has an `IMAGE` or `VIDEO` header with `example.link` (same format on all
   * cards), a body of up to 160 characters, and 1–2 buttons.
   * - Card buttons are `QUICK_REPLY`, `URL` or `PHONE_NUMBER`, with the same types in the
   * same order on every card.
   * - `COPY_CODE` buttons need `MARKETING`.
   * - Send `wabaNumbers` (with country code) to choose the channels. If you leave it out,
   * the template is created on one channel that DoubleTick picks.
   *
   * ### How it works
   * - New templates start as `PENDING` until Meta reviews them. Use **Get Templates** to
   * check `status` and get the template `id`.
   * - The template is created once for each WhatsApp Business Account and saved on every
   * number in that account.
   * - The response is only `success: true`. If any account accepts the template, the call
   * succeeds and other accounts' failures are not reported, so check per channel with **Get
   * Templates**.
   * - Fails if a template with the same `name` and `language` already exists. Also fails if
   * the name is in use with a different category.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Create New Template
   * @throws FetchError<400, types.CreateTemplateResponse400> Incorrect payload
   * @throws FetchError<401, types.CreateTemplateResponse401> Unauthorized
   * @throws FetchError<429, types.CreateTemplateResponse429> Too Many Requests: Rate Limit Exceeded
   */
  createTemplate(body: types.CreateTemplateViaPublicApiDto): Promise<FetchResponse<201, types.CreateTemplateViaPublicApiResponseDto>> {
    return this.core.fetch('/template', 'post', body);
  }

  /**
   * Deletes a message template from a WhatsApp number.
   *
   * ### Before you call
   * - `name` (the template name) and `wabaPhoneNumber` (the channel number) are both
   * required.
   *
   * ### How it works
   * - Removes the template from Meta and deletes every language version of that `name` on
   * the number.
   * - Scheduled messages that use the template are marked as failed.
   * - If your first-message (welcome) bot sends this template, that bot step is removed and
   * the bot is turned off.
   * - Returns `success: true` when Meta confirms the deletion.
   *
   * @summary Delete Template
   * @throws FetchError<400, types.DeleteTemplateResponse400> Incorrect payload
   * @throws FetchError<401, types.DeleteTemplateResponse401> Unauthorized
   */
  deleteTemplate(body: types.DeleteTemplateDto): Promise<FetchResponse<201, types.DeleteTemplateViaPublicApiResponseDto>> {
    return this.core.fetch('/template', 'delete', body);
  }

  /**
   * Edits an existing message template and resubmits it to Meta for review.
   *
   * ### Before you call
   * - `templateId` is the template `id` from **Get Templates**.
   * - Send the full template in the same format as **Create New Template**. Keep the same
   * `name`, because names cannot be changed.
   * - Send the template's own number in `wabaNumbers`.
   * - Only `APPROVED`, `REJECTED` or `PAUSED` templates can be edited, and only 24 hours or
   * more after their last edit.
   * - The `category` of an `APPROVED` template cannot be changed.
   * - Templates on Dialog360 channels cannot be edited.
   *
   * ### How it works
   * - After an edit, the template goes back to `PENDING` until Meta reviews it again.
   * - Fails if a broadcast that is in progress uses the template.
   * - Returns `success: true`.
   *
   * @summary Edit Template
   * @throws FetchError<400, types.EditTemplateResponse400> Incorrect payload
   * @throws FetchError<401, types.EditTemplateResponse401> Unauthorized
   */
  editTemplate(body: types.EditTemplateViaPublicApiDto, metadata: types.EditTemplateMetadataParam): Promise<FetchResponse<201, types.EditTemplateViaPublicApiResponseDto>> {
    return this.core.fetch('/template/{templateId}', 'patch', body, metadata);
  }

  /**
   * Shows what **Start Template Migration** would copy from one number to another, without
   * changing anything.
   *
   * ### Before you call
   * - `sourceWabaNumber` and `destinationWabaNumber` are channel numbers of your
   * organization, with the country code (a leading `+` is optional).
   * - Both numbers must be connected, on different WhatsApp Business Accounts owned by the
   * same Meta business, and on DoubleTick, ValueFirst or Tata.
   * - The API key's user needs the Migrate Templates permission, access to the source
   * number's templates and permission to create templates on the destination number.
   * Otherwise the call fails with 403.
   *
   * ### How it works
   * - Reads both numbers' templates from Meta.
   * - `eligible` counts the source templates Meta can copy: `APPROVED`, with a GREEN or
   * UNKNOWN quality rating (or none yet). The others are counted in `skippedNotApproved` and
   * `skippedLowQuality`.
   * - `alreadyInDestination` is how many eligible templates (same name and language) the
   * destination already has; they are not copied again. It is `null` when the destination's
   * templates couldn't be read.
   *
   * ### Rate limit
   * - 10 requests per minute per organization.
   *
   * @summary Preview Template Migration
   * @throws FetchError<400, types.PreviewTemplateMigrationResponse400> Bad Request
   * @throws FetchError<401, types.PreviewTemplateMigrationResponse401> Unauthorized
   * @throws FetchError<403, types.PreviewTemplateMigrationResponse403> Forbidden
   * @throws FetchError<404, types.PreviewTemplateMigrationResponse404> Not Found
   * @throws FetchError<412, types.PreviewTemplateMigrationResponse412> Precondition Failed
   * @throws FetchError<422, types.PreviewTemplateMigrationResponse422> Unprocessable Entity
   * @throws FetchError<429, types.PreviewTemplateMigrationResponse429> Too Many Requests
   */
  previewTemplateMigration(body: types.PublicPreviewTemplateMigrationDto): Promise<FetchResponse<200, types.PublicTemplateMigrationPreviewResponseDto>> {
    return this.core.fetch('/template/migrate/preview', 'post', body);
  }

  /**
   * Starts copying approved templates from one number to another number of the same Meta
   * business. The copy runs in the background; follow it with **Get Template Migration
   * Status**.
   *
   * ### Before you call
   * - `sourceWabaNumber` and `destinationWabaNumber` are channel numbers of your
   * organization, with the country code (a leading `+` is optional).
   * - Both numbers must be connected, on different WhatsApp Business Accounts owned by the
   * same Meta business, and on DoubleTick, ValueFirst or Tata.
   * - The API key's user needs the Migrate Templates permission, access to the source
   * number's templates and permission to create templates on the destination number.
   * Otherwise the call fails with 403.
   * - `templates` is optional: templates on the source number by `name` and `language`, for
   * example the templates that failed in an earlier migration. Without it, every eligible
   * template is copied. If any of them isn't on the source number, the call fails with 422
   * `TEMPLATE_MIGRATION_TEMPLATES_NOT_FOUND` listing them; ones that are there but can't be
   * copied (not approved, low quality) are skipped.
   * - Call **Preview Template Migration** first to see what will be copied.
   *
   * ### How it works
   * - Copies the eligible templates (see **Preview Template Migration**) that the
   * destination doesn't already have, in batches. Meta reviews the copies again, so some may
   * show as `PENDING` on the destination for a while.
   * - Returns an `operationId` right away.
   * - One migration runs per destination WhatsApp Business Account at a time; a second one
   * fails with 409 until the first finishes.
   * - When the copy finishes, the destination number's template list is refreshed, so the
   * copies show up in **Get Templates**.
   *
   * ### Limits
   * - An organization can start 10 migrations in 24 hours; the 11th fails with 429.
   * - 10 requests per minute per organization.
   *
   * @summary Start Template Migration
   * @throws FetchError<400, types.StartTemplateMigrationResponse400> Bad Request
   * @throws FetchError<401, types.StartTemplateMigrationResponse401> Unauthorized
   * @throws FetchError<403, types.StartTemplateMigrationResponse403> Forbidden
   * @throws FetchError<404, types.StartTemplateMigrationResponse404> Not Found
   * @throws FetchError<409, types.StartTemplateMigrationResponse409> Conflict
   * @throws FetchError<412, types.StartTemplateMigrationResponse412> Precondition Failed
   * @throws FetchError<422, types.StartTemplateMigrationResponse422> Unprocessable Entity
   * @throws FetchError<429, types.StartTemplateMigrationResponse429> Too Many Requests
   */
  startTemplateMigration(body: types.PublicStartTemplateMigrationDto): Promise<FetchResponse<200, types.PublicStartTemplateMigrationResponseDto>> {
    return this.core.fetch('/template/migrate', 'post', body);
  }

  /**
   * Shows the progress and result of a template migration.
   *
   * ### Before you call
   * - `operationId` comes from **Start Template Migration**.
   * - The API key's user needs the same access as starting: the Migrate Templates
   * permission, access to the source number's templates and permission to create templates
   * on the destination number. Otherwise the call fails with 403.
   *
   * ### How it works
   * - `status` is `QUEUED`, `IN_PROGRESS`, `COMPLETE` or `FAILED`. `phase` is `MIGRATING`
   * while templates are copied, `SYNCING` while the destination's list is refreshed, then
   * `DONE`.
   * - `eligible` is how many templates were sent to Meta; `alreadyInDestination` were
   * skipped because the destination had them.
   * - `migratedCount` and `failedCount` update while it runs.
   * - `failed` lists each template Meta did not copy, with Meta's reason. It is filled once
   * the migration finishes. Pass their `name` and `language` to **Start Template Migration**
   * as `templates` to retry them.
   * - `failedMessage` explains a migration that stopped as a whole, for example when a
   * number was disconnected. Templates it never reached are not in `failed`: start the
   * migration again without `templates`. Templates already on the destination are skipped.
   * - `syncError: true` means the copies were made but the destination's list couldn't be
   * refreshed; it catches up on the next sync.
   *
   * ### Rate limit
   * - 120 requests per minute per organization.
   *
   * @summary Get Template Migration Status
   * @throws FetchError<401, types.GetTemplateMigrationStatusResponse401> Unauthorized
   * @throws FetchError<403, types.GetTemplateMigrationStatusResponse403> Forbidden
   * @throws FetchError<404, types.GetTemplateMigrationStatusResponse404> Not Found
   * @throws FetchError<429, types.GetTemplateMigrationStatusResponse429> Too Many Requests
   */
  getTemplateMigrationStatus(metadata: types.GetTemplateMigrationStatusMetadataParam): Promise<FetchResponse<200, types.PublicTemplateMigrationStatusResponseDto>> {
    return this.core.fetch('/template/migrate/{operationId}', 'get', metadata);
  }

  /**
   * Lists your message templates, with their components, status and the channel number each
   * belongs to.
   *
   * ### Before you call
   * - Optional filters: `status`, `name`, `language`, `category`.
   * - `wabaPhoneNumbers` (comma-separated) limits the results to those channels.
   *
   * ### How it works
   * - Returns only `APPROVED` templates by default. Use `status=ALL` to get every status.
   * - `name` matches any part of the name and ignores case.
   * - Without a number filter, it returns templates from every connected channel you can
   * access.
   * - All matches come back in one response. There is no pagination.
   * - Each template's `id` is the `templateId` you pass to **Edit Template**.
   *
   * ### Quality rating
   * Each template has a `qualityScore`, which is Meta's quality rating for it:
   * - `High`: Meta rates the template GREEN.
   * - `Medium`: Meta rates it YELLOW.
   * - `Low`: Meta rates it RED.
   * - `Pending`: Meta hasn't sent a score yet, or the score is UNKNOWN.
   *
   * @summary Get Templates
   * @throws FetchError<400, types.GetTemplatesResponse400> Incorrect payload
   * @throws FetchError<401, types.GetTemplatesResponse401> Unauthorized
   */
  getTemplates(metadata?: types.GetTemplatesMetadataParam): Promise<FetchResponse<201, types.GetTemplatesResponse201>> {
    return this.core.fetch('/v2/templates', 'get', metadata);
  }

  /**
   * Delete up to 10 customers by phone number.
   *
   * ### Before you call
   * - `phoneNumbers`: 1 to 10 valid phone numbers with country code, for example
   * `+919876543210`.
   * - You need the permission to delete customers.
   * - The API key's user can delete at most 200 customers per day. A request that would go
   * over this is refused with `403`.
   *
   * ### How it works
   * - Deletion is queued. A success response means the request was accepted, not that
   * deletion is complete.
   * - The response has a `message` and, if some numbers matched no customer,
   * `notFoundPhoneNumbers`.
   * - If none of the numbers match a customer, you get a 404 with `notFoundPhoneNumbers`.
   *
   * ### Rate limit
   * - 30 requests per minute.
   *
   * @summary Delete Customer
   * @throws FetchError<400, types.DeleteCustomerResponse400> More than 10 phone numbers in the request, an empty/missing phoneNumbers array, or an
   * invalid phone number format
   * @throws FetchError<401, types.DeleteCustomerResponse401> Unauthorized
   * @throws FetchError<403, types.DeleteCustomerResponse403> Forbidden
   * @throws FetchError<404, types.DeleteCustomerResponse404> None of the given phone numbers matched a customer for this org
   * @throws FetchError<429, types.DeleteCustomerResponse429> Too Many Requests: Rate Limit Exceeded
   */
  deleteCustomer(body: types.DeleteCustomerDto): Promise<FetchResponse<201, types.DeleteCustomerResponseDto>> {
    return this.core.fetch('/customer', 'delete', body);
  }

  /**
   * Get a customer's name, phone number or Instagram username, assigned team member and
   * custom fields.
   *
   * ### Before you call
   * - For WhatsApp, send `phoneNumber` (with country code; the leading `+` is optional) or
   * `customerId`.
   * - For Instagram, set `channelType` to `INSTAGRAM` and send `customerHandle` (the
   * customer's Instagram username, without the `@`) or `customerId`.
   * - `wabaNumber` (WhatsApp) or `channelHandle` (your Instagram account's username) is
   * optional: the channel whose chat to read. It must be connected.
   *
   * ### How it works
   * - Without `wabaNumber` or `channelHandle`, a connected WhatsApp number or Instagram
   * account of your account is used.
   * - `tags` are returned only when you send `wabaNumber` or `channelHandle`.
   * - The response includes `customFields` and `channelCustomFields`. Channel fields cover
   * the given channel, or every connected channel of that type if none is given. Each one
   * carries `wabaNumber` (WhatsApp) or `channelHandle` (Instagram).
   * - `channelType` says which channel the customer is on. An Instagram customer also has
   * `customerHandle`, and `phone` is empty.
   * - Custom fields hidden from the API key user's role are left out.
   * - Returns 404 if no customer matches, or if no connected Instagram account matches
   * `channelHandle`.
   *
   * ### Rate limit
   * - 180 requests per minute.
   *
   * @summary Get customer details 
   * @throws FetchError<400, types.GetCustomerDetailsResponse400> Incorrect payload
   * @throws FetchError<401, types.GetCustomerDetailsResponse401> Unauthorized
   * @throws FetchError<404, types.GetCustomerDetailsResponse404> NotFound
   * @throws FetchError<429, types.GetCustomerDetailsResponse429> Too Many Requests: Rate Limit Exceeded
   */
  getCustomerDetails(metadata?: types.GetCustomerDetailsMetadataParam): Promise<FetchResponse<200, types.CustomerDetailsResponse>> {
    return this.core.fetch('/customer/details', 'get', metadata);
  }

  /**
   * Add tags, set custom fields, update the name or opt-in, or assign a team member for a
   * customer.
   *
   * ### Before you call
   * - For WhatsApp, `phone` is required, with country code.
   * - For Instagram, set `channelType` to `INSTAGRAM` and send `customerHandle` (the
   * customer's Instagram username, without the `@`). `channelHandle` (your Instagram
   * account's username) takes the place of `wabaNumber`.
   * - Send at least one of `tags`, `customFields`, `name` or `optIn`.
   * - Each tag is up to 50 characters. Each custom field value is up to 3000 characters.
   * - `wabaNumber` (optional, with country code) must be a connected number. It is required
   * to set channel-level custom fields.
   * - To create a custom field that does not exist yet, you need permission to manage custom
   * fields.
   *
   * ### How it works
   * - If no customer has the phone number, one is created. An Instagram customer is never
   * created: it must have messaged your account, or the request returns 404.
   * - Tags that do not exist are created. Tags are added; existing tags stay.
   * - Custom fields are matched by name. A new field is created as channel-level when
   * `wabaNumber` or `channelHandle` is sent, otherwise as customer-level.
   * - A system field (such as `Language`) never gets a new option: its value must match an
   * existing option by name or by code (`en`, `hi`, ...), ignoring case and surrounding
   * spaces. A value that matches none is not written and is listed in
   * `customFields.errored`; if that leaves the request with nothing to change on an existing
   * customer, the response is 422 `CUSTOM_FIELD_VALUE_NOT_AN_OPTION`.
   * - Tags apply to the customer's chat on the given `wabaNumber` or `channelHandle`, or on
   * every connected number or Instagram account if it is left out.
   * - `agentPhone` assigns the chat to that team member. An unknown number fails the
   * request.
   * - Results are per item: `tags.added`, `customFields.added` and `customFields.errored`
   * (with a reason each), plus `customerId`.
   *
   * @summary Assign Custom Fields and/or Tags to Customer
   * @throws FetchError<400, types.CustomerAssignTagsCustomFieldsResponse400> Incorrect payload
   * @throws FetchError<401, types.CustomerAssignTagsCustomFieldsResponse401> Unauthorized
   * @throws FetchError<422, types.CustomerAssignTagsCustomFieldsResponse422> Every custom field sent is a system field (for example `Language`) and none of its
   * values matches one of the field's options, so nothing was changed. Returned only when
   * the request has nothing else in it (no other custom field, `tags`, `name`, `optIn` or
   * `agentPhone`) and the customer already existed; otherwise the response is 201 and each
   * rejected value is listed in `customFields.errored`.
   */
  customerAssignTagsCustomFields(body: types.AssignCustomFieldsChatTagsToCustomerDto): Promise<FetchResponse<201, types.AssignCustomFieldsChatTagsToCustomerResponseDto>> {
    return this.core.fetch('/customer/assign-tags-custom-fields', 'post', body);
  }

  /**
   * Remove tags and/or custom field values from a customer.
   *
   * ### Before you call
   * - For WhatsApp, `phone` is required, with country code.
   * - For Instagram, set `channelType` to `INSTAGRAM` and send `customerHandle` (the
   * customer's Instagram username, without the `@`). `channelHandle` (your Instagram
   * account's username) takes the place of `wabaNumber`.
   * - Send `tags` and/or `customFields` as lists of names.
   * - `wabaNumber` (optional, with country code) must be a connected number. It, or
   * `channelHandle` for Instagram, is required to remove channel-level custom fields.
   *
   * ### How it works
   * - Without `wabaNumber` or `channelHandle`, tags are removed from the customer's chats on
   * every connected number or Instagram account.
   * - Returns 404 if no Instagram customer matches `customerHandle`.
   * - Results are per item: `removed` and `errored` lists for `tags` and `customFields`.
   * - Errors you may see: "No such tag found", "Tag not assigned to chat", "No such custom
   * field found", or insufficient permissions for a field.
   * - `shouldCreateChatLog` (default `true`) controls whether custom field removal is logged
   * in the chat.
   *
   * @summary Remove Custom Fields and/or Tags from Customer
   * @throws FetchError<400, types.CustomerRemoveTagsCustomFieldsResponse400> Incorrect payload
   * @throws FetchError<401, types.CustomerRemoveTagsCustomFieldsResponse401> Unauthorized
   */
  customerRemoveTagsCustomFields(body: types.RemoveTagsAndCustomFieldsFromCustomerDto): Promise<FetchResponse<201, types.RemoveTagsAndCustomFieldsFromCustomerResponseDto>> {
    return this.core.fetch('/customer/remove-tags-custom-fields', 'post', body);
  }

  /**
   * Add tags and/or set chat-level custom fields on a WhatsApp group chat.
   *
   * ### Before you call
   * - `groupId` is required: the WhatsApp group's ID.
   * - Send `tags` and/or `customFields`. Each tag is up to 50 characters; each custom field
   * value up to 3000 characters.
   * - To create a custom field that does not exist yet, you need permission to manage custom
   * fields.
   *
   * ### How it works
   * - Tags that do not exist are created and added to the group chat. Existing tags stay.
   * - Custom fields are matched by name and set on the group chat.
   * - Results are per item: `tags.added`, `customFields.added` and `customFields.errored`
   * (with a reason each).
   * - Returns 404 if the group, or its chat, is not found.
   *
   * @summary Assign Custom Fields and/or Tags to WA Group
   * @throws FetchError<400, types.WaGroupAssignTagsCustomFieldsResponse400> Incorrect payload
   * @throws FetchError<401, types.WaGroupAssignTagsCustomFieldsResponse401> Unauthorized
   * @throws FetchError<404, types.WaGroupAssignTagsCustomFieldsResponse404> Group or chat not found
   */
  waGroupAssignTagsCustomFields(body: types.AssignCustomFieldsChatTagsToWaGroupDto): Promise<FetchResponse<201, types.AssignCustomFieldsChatTagsToWaGroupResponseDto>> {
    return this.core.fetch('/wa-group/assign-tags-custom-fields', 'post', body);
  }

  /**
   * Remove tags and/or chat-level custom field values from a WhatsApp group chat.
   *
   * ### Before you call
   * - `groupId` is required: the WhatsApp group's ID.
   * - Send `tags` and/or `customFields` as lists of names.
   *
   * ### How it works
   * - Results are per item: `removed` and `errored` lists for `tags` and `customFields`.
   * - Customer-level custom fields cannot be removed from a group; they are reported in
   * `errored`.
   * - Other errors you may see: "No such tag found", "Tag not assigned to group", "No such
   * custom field found".
   * - `shouldCreateChatLog` (default `true`) controls whether the change is logged in the
   * chat.
   * - Returns 404 if the group, or its chat, is not found.
   *
   * @summary Remove Custom Fields and/or Tags from WA Group
   * @throws FetchError<400, types.WaGroupRemoveTagsCustomFieldsResponse400> Incorrect payload
   * @throws FetchError<401, types.WaGroupRemoveTagsCustomFieldsResponse401> Unauthorized
   * @throws FetchError<404, types.WaGroupRemoveTagsCustomFieldsResponse404> Group or chat not found
   */
  waGroupRemoveTagsCustomFields(body: types.RemoveTagsAndCustomFieldsFromWaGroupDto): Promise<FetchResponse<201, types.RemoveTagsAndCustomFieldsFromWaGroupResponseDto>> {
    return this.core.fetch('/wa-group/remove-tags-custom-fields', 'post', body);
  }

  /**
   * Block a customer by phone number.
   *
   * ### Before you call
   * - `phone` is required, with country code, for example `+919999999999`.
   * - The customer must already exist in your account.
   *
   * ### How it works
   * - The customer is blocked on all connected WhatsApp numbers.
   * - A "Customer blocked by ..." note is added to the customer's chat.
   * - The response is an empty object.
   * - Fails with "Invalid customer!" if no customer has that number.
   * - Use **Unblock a customer** to reverse it.
   *
   * @summary Block a customer 
   * @throws FetchError<400, types.BlockUnblockCustomerResponse400> Incorrect payload
   * @throws FetchError<401, types.BlockUnblockCustomerResponse401> Unauthorized
   * @throws FetchError<404, types.BlockUnblockCustomerResponse404> NotFound
   */
  blockUnblockCustomer(body: types.BlockCustomerDto): Promise<FetchResponse<201, types.CustomerBlockUnblockResponseDto>> {
    return this.core.fetch('/customer/block', 'post', body);
  }

  /**
   * Unblock a previously blocked customer by phone number.
   *
   * ### Before you call
   * - `phone` is required, with country code, for example `+919999999999`.
   * - The customer must already exist in your account.
   *
   * ### How it works
   * - The customer is unblocked on all connected WhatsApp numbers.
   * - A "Customer unblocked by ..." note is added to the customer's chat.
   * - The response is an empty object.
   * - Fails with "Invalid customer!" if no customer has that number.
   *
   * @summary Unblock a customer 
   * @throws FetchError<400, types.UnblockUnblockCustomerResponse400> Incorrect payload
   * @throws FetchError<401, types.UnblockUnblockCustomerResponse401> Unauthorized
   * @throws FetchError<404, types.UnblockUnblockCustomerResponse404> NotFound
   */
  unblockUnblockCustomer(body: types.UnblockCustomerDto): Promise<FetchResponse<201, types.CustomerBlockUnblockResponseDto>> {
    return this.core.fetch('/customer/unblock', 'post', body);
  }

  /**
   * Assigns a team member to a customer's chat or to a WhatsApp group chat.
   *
   * ### Before you call
   * - Send `customerPhoneNumber` (with country code) or `groupId`; at least one is required.
   * If both are sent, `groupId` is used.
   * - `assignedUserPhoneNumber` (with country code) is required and must belong to an
   * existing team member.
   * - Pass `wabaNumber` (with country code) to assign the chat on one WhatsApp number only.
   *
   * ### How it works
   * - If the customer does not exist yet, it is created.
   * - Without `wabaNumber`, the customer's chat on every connected WhatsApp number is
   * assigned.
   * - If the chat is already assigned and `reassign` is not `true`, nothing changes and the
   * current assignee is returned.
   * - Set `assignedUserPhoneNumber` to `random` to pick a random online team member who has
   * chat capacity.
   * - Fails if the chosen member is at their chat capacity; pick another member.
   * - The response contains the assignee's `name`, `email` and `phone`.
   *
   * @summary Assign team member to chat
   * @throws FetchError<400, types.AssignTeamMemberToChatResponse400> Incorrect payload
   * @throws FetchError<401, types.AssignTeamMemberToChatResponse401> Unauthorized
   * @throws FetchError<422, types.AssignTeamMemberToChatResponse422> User is not a member of the team
   */
  assignTeamMemberToChat(body: types.AssignTeamMemberChatDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/team-member/assign', 'post', body);
  }

  /**
   * Removes the assigned team member from a customer's chat or a WhatsApp group chat.
   *
   * ### Before you call
   * - Send `customerPhoneNumber` (with country code) or `groupId`; at least one is required.
   * If both are sent, `groupId` is used.
   * - With `customerPhoneNumber`, pass `wabaNumber` (with country code) to pick the WhatsApp
   * number whose chat is unassigned.
   * - The customer, group and chat must already exist.
   *
   * ### How it works
   * - Returns `success: true` once the chat is unassigned.
   * - Returns not found if the customer, group or chat does not exist.
   *
   * @summary Unassign team member from a chat
   * @throws FetchError<400, types.UnassignTeamMemberFromChatResponse400> Incorrect payload
   * @throws FetchError<401, types.UnassignTeamMemberFromChatResponse401> Unauthorized
   * @throws FetchError<422, types.UnassignTeamMemberFromChatResponse422> User is not a member of the team
   */
  unassignTeamMemberFromChat(body: types.UnassignTeamMemberChatDto): Promise<FetchResponse<201, types.UnassignTeamMemberFromChatResponse201>> {
    return this.core.fetch('/team-member/unassign', 'post', body);
  }

  /**
   * Logs a team member out of DoubleTick on all their devices.
   *
   * ### Before you call
   * - The API key must belong to the organization owner.
   * - `userPhoneNumber` (with country code) is required and must belong to a member of your
   * organization.
   *
   * ### How it works
   * - Returns `success: true` once the member is logged out.
   * - Fails if no user has that number, or the user is not a member of your organization.
   *
   * @summary Logout a team member
   * @throws FetchError<400, types.LogoutTeamMemberResponse400> Incorrect payload
   * @throws FetchError<401, types.LogoutTeamMemberResponse401> Unauthorized
   * @throws FetchError<422, types.LogoutTeamMemberResponse422> User is not a member of the team
   */
  logoutTeamMember(body: types.LogoutTeamMemberDto): Promise<FetchResponse<201, types.LogoutTeamMemberResponse201>> {
    return this.core.fetch('/team-member/logout', 'post', body);
  }

  /**
   * Check whether a customer's last message got a reply within a time limit, and who the
   * chat is assigned to.
   *
   * ### Before you call
   * - `phoneNumber` and `wabaNumber` are required: digits with country code, without `+`.
   * `wabaNumber` must be a connected number.
   * - `waitingForResponseInSec` is required: the allowed reply time in seconds.
   * - `defaultAgentName` and `defaultAgentNumber` are required. They are returned when the
   * chat has no assigned team member.
   *
   * ### How it works
   * - `revertedOnTime` is `false` when the chat is open, the last message is from the
   * customer, and it is older than `waitingForResponseInSec`.
   * - Otherwise `revertedOnTime` is `true`.
   * - The response also gives the assigned team member's `agentName` and `agentPhoneNumber`,
   * or your defaults.
   * - If the customer has no chat on that number, `revertedOnTime` is `false` with your
   * defaults.
   * - Returns 404 if no customer has that phone number.
   *
   * @summary Check reverted on time
   * @throws FetchError<400, types.CheckRevertedOnTimeResponse400> Incorrect payload
   * @throws FetchError<401, types.CheckRevertedOnTimeResponse401> Unauthorized
   */
  checkRevertedOnTime(body: types.CheckRevertedOnTimeDto): Promise<FetchResponse<201, types.CheckRevertedOnTimeResponse201>> {
    return this.core.fetch('/customer/check-reverted-on-time', 'get', body);
  }

  /**
   * Create a new broadcast group, optionally with its first members.
   *
   * ### Before you call
   * - `name` is required and must not match an existing group's name.
   * - `members` is optional. Each member needs a `phone` with country code; `name` is
   * optional.
   *
   * ### How it works
   * - Members are saved as customers. Those already in your account are reused.
   * - The response has `groupData` (`groupId`, `memberCount`, `groupChatName`) and
   * `invalidMembers`.
   * - Numbers that cannot be parsed are returned in `invalidMembers`. If every number is
   * invalid, the request fails.
   * - Demo accounts have a cap on groups and members; members over the cap come back in
   * `invalidMembers`.
   *
   * @summary Create a new group
   */
  createGroup(body: types.CreateGroupDto): Promise<FetchResponse<201, types.CreateGroupResponseDto>> {
    return this.core.fetch('/groups', 'post', body);
  }

  /**
   * Delete one or more broadcast groups.
   *
   * ### Before you call
   * - Send `groupIds`: a non-empty list of group IDs, as returned by **Get paginated
   * groups** or **Create a new group**.
   * - You need permission to manage these groups.
   *
   * ### How it works
   * - The groups and their broadcast chats are deleted. This cannot be undone.
   * - The response is an empty object.
   * - The request fails if none of the IDs match a group in your account.
   * - The account's internal broadcast list cannot be deleted; including it fails the
   * request.
   *
   * @summary Delete groups
   */
  deleteGroups(body: types.DeleteGroupRequestDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/groups', 'delete', body);
  }

  /**
   * List your broadcast groups, 20 per page, with optional search and sorting.
   *
   * ### Before you call
   * - You need permission to manage broadcast groups or their access.
   * - `searchQuery` (optional) matches any part of the group name, ignoring case.
   * - `orderBy` (optional) is one of `NAME`, `DATE_CREATED`, `DATE_UPDATED`,
   * `LAST_MESSAGE_GROUP_DATE`. When set, `format` is required: `ascending` or `descending`.
   *
   * ### How it works
   * - Without `orderBy`, groups are sorted by name, A to Z.
   * - The response has `groups` and `paginationParams`. `hasMore` tells you if another page
   * exists.
   * - To get the next page, send the same sort and search, plus `afterGroupId` and
   * `afterGroupName` (sorted by `NAME`) or `afterDateCreated` (sorted by `DATE_CREATED`)
   * from `paginationParams`.
   * - Demo accounts only see groups created by the API key's user.
   *
   * @summary Get paginated groups
   */
  getPaginatedGroupsV2(metadata?: types.GetPaginatedGroupsV2MetadataParam): Promise<FetchResponse<200, types.GetPaginatedGroupsResponseDto>> {
    return this.core.fetch('/groups', 'get', metadata);
  }

  /**
   * Create a dynamic customer segment from a filter, the same kind of segment built from
   * **Customers → Add Filter** in the dashboard.
   *
   * ### Before you call
   * - `name` is required, up to 255 characters, and must be unique in the account.
   * `description` is optional, up to 1000 characters.
   * - `filters.filterGroups` is required: 1 to 25 filter groups.
   * - Tags and select options used in conditions must already exist. Tag names must match
   * exactly, including case.
   * - You need the **Manage Customer segments** permission.
   * - Do not send `type`. This endpoint always creates a dynamic segment.
   *
   * ### How it works
   * - The segment stores the filter, not a list of customers. Membership is evaluated every
   * time the segment is viewed or used for a broadcast, so customers who are added, edited
   * or tagged later enter or leave the segment automatically.
   * - The response returns the segment's `id`, `name`, `description`, `type`, `filters` and
   * `userPreference`.
   * - Sending the same `name` twice, even at the same time, creates one segment; the other
   * request fails with "already exists".
   *
   * #### Filter groups
   * - Each group holds one or more `conditions`. Conditions inside a group are joined with
   * **AND**.
   * - Every group after the first can set `joinWithPrevious` to `AND` (default) or `OR`. It
   * is not allowed on the first group.
   * - Groups are evaluated left to right, with no AND-before-OR precedence: `A OR B AND C`
   * means `(A OR B) AND C`.
   * - A field can be used only **once per group**. Use another group to filter the same
   * field again.
   *
   * Example: `(Name contains "a" AND created in the last 30 days) OR (tagged VIP)` is two
   * groups, the second with `joinWithPrevious: "OR"`.
   *
   * #### Conditions
   * Each condition names a field by the name shown in the dashboard (`id`) with its `type`,
   * an `operator` and a `value`.
   *
   * | Field | `type` |
   * |---|---|
   * | `Name`, `Phone Number` | `text` |
   * | `Tags` | `array` |
   * | Customer custom fields | `text`, `number`, `date`, `boolean`, `single_select`,
   * `multi_select` |
   *
   * | `type` | Operators |
   * |---|---|
   * | `text` | `IS_SET`, `IS_NOT_SET`, `EQUALS`, `CONTAINS`, `NOT_CONTAINS`, `STARTS_WITH`,
   * `ENDS_WITH` |
   * | `array` | `ANY_OF`, `ALL_OF`, `NONE_OF`, `NOT_EQUALS`, `NOT_CONTAINS`, `IS_SET`,
   * `IS_NOT_SET` |
   * | `number` | `IS_SET`, `IS_NOT_SET`, `EQUALS`, `NOT_EQUALS`, `LESS_THAN`,
   * `LESS_THAN_EQUAL_TO`, `GREATER_THAN`, `GREATER_THAN_EQUAL_TO`, `BETWEEN`, `NOT_BETWEEN`
   * |
   * | `boolean` | `IS_SET`, `IS_NOT_SET`, `EQUALS`, `NOT_EQUALS` |
   * | `date` | `IS_SET`, `IS_NOT_SET`, `ON_DATE`, `NOT_ON_DATE`, `BEFORE_DATE`,
   * `AFTER_DATE`, `BETWEEN`, `NOT_BETWEEN`, `IN_THE_LAST`, `NOT_IN_THE_LAST` |
   * | `single_select` | `IS_SET`, `IS_NOT_SET`, `EQUALS`, `NOT_EQUALS`, `ANY_OF`, `NONE_OF`
   * |
   * | `multi_select` | `IS_SET`, `IS_NOT_SET`, `ANY_OF`, `ALL_OF`, `NONE_OF`, `NOT_EQUALS` |
   *
   * #### Values
   * The operator decides the shape of `value`:
   *
   * | Operators | `value` |
   * |---|---|
   * | `BETWEEN`, `NOT_BETWEEN` | `{ "type": "BETWEEN", "start": ..., "end": ... }`; `end`
   * must be greater than `start` |
   * | `IN_THE_LAST`, `NOT_IN_THE_LAST` | `{ "type": "DATE_PERIOD", "value": 30, "suffix":
   * "days" }`; `value` greater than 0; `suffix` is `seconds`, `minutes`, `hours`, `days`,
   * `weeks`, `months` or `years` |
   * | `IS_SET`, `IS_NOT_SET` | `{ "type": "NO_VALUE" }`, or leave `value` out |
   * | All other operators | `{ "type": "VALUE", "value": ... }` |
   *
   * - **text**: non-blank text, up to 255 characters.
   * - **number**: a number, or a plain decimal text such as `"9"`.
   * - **boolean**: `true` or `false`.
   * - **date**: ISO 8601 date and time **with an offset**, for example
   * `2026-01-31T00:00:00+05:30`. Dates are returned in UTC. `ON_DATE` and `NOT_ON_DATE` are
   * stored as 12:00 of that day.
   * - **tags and select fields**: a text, or a list of 1 to 1000 texts of up to 255
   * characters each.
   *
   * #### Columns and sort (optional)
   * - `userPreference` sets the segment's columns (`fieldIds`) and `sort`, using the same
   * field names.
   * - It is saved for the API key's user and for the person who created the API key. Other
   * dashboard users see the default columns (Name, Phone Number) sorted by Name. If it is
   * left out, the defaults are used.
   *
   * ### Rate limit
   * - 10 requests per minute.
   *
   * @summary Create a new Dynamic Group Segment
   * @throws FetchError<400, types.CustomerCreateDynamicSegmentResponse400> Bad request. The message says what is invalid and where, for example an unknown field,
   * an unsupported operator, a tag that does not exist, more than 25 filter groups or a name
   * that already exists
   * @throws FetchError<429, types.CustomerCreateDynamicSegmentResponse429> Too Many Requests: Rate Limit Exceeded
   */
  customerCreateDynamicSegment(body: types.CustomerCreateDynamicSegmentBodyParam): Promise<FetchResponse<200, types.CustomerCreateDynamicSegmentResponse200>> {
    return this.core.fetch('/customer/create-dynamic-segment', 'post', body);
  }

  /**
   * Add customers to an existing broadcast group by phone number.
   *
   * ### Before you call
   * - `groupId` is required and must be an existing group, not a dynamic segment.
   * - `members` is a non-empty list. Each member needs a `phone` with country code; `name`
   * is optional.
   * - You need permission to add members to that group.
   *
   * ### How it works
   * - Numbers not yet in your account are saved as new customers.
   * - The response lists `createdMembers` (newly added), `membersAlreadyPresent` and
   * `invalidMembers`, plus the `groupId`.
   * - Adding a number that is already a member is safe; it is reported in
   * `membersAlreadyPresent`.
   * - If every number is invalid, the request fails.
   * - Demo accounts have a member cap; members over it come back in `invalidMembers`.
   *
   * @summary Add members to a group
   */
  addMembersToGroup(body: types.AddGroupMembersRequestDto): Promise<FetchResponse<200, types.AddGroupMembersResponse>> {
    return this.core.fetch('/groups/add-members', 'post', body);
  }

  /**
   * Remove customers from a broadcast group by phone number.
   *
   * ### Before you call
   * - `groupId` is required.
   * - `phoneNumbers` is a non-empty list of valid phone numbers with country code.
   * - You need permission to remove members from that group.
   *
   * ### How it works
   * - The response has two lists: `success` (removed) and `failed`.
   * - A number lands in `failed` if no customer has it, it is not in the group, or the
   * removal failed.
   * - Duplicate numbers in the request are removed once.
   * - The customers themselves are not deleted.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Remove members from a group
   * @throws FetchError<429, types.RemoveMembersFromGroupResponse429> Too Many Requests: Rate Limit Exceeded
   */
  removeMembersFromGroup(body: types.RemoveMembersFromGroupRequestDto): Promise<FetchResponse<200, types.RemoveMembersFromGroupResponseDto>> {
    return this.core.fetch('/groups/remove-members', 'delete', body);
  }

  /**
   * Sets a broadcast group's access mode and, for a PRIVATE group, each listed team member's
   * access level.
   *
   * - `PUBLIC`: every team member can access the group. `teamMembers` is ignored.
   * - `PRIVATE`: only team members with an access level can access the group. Team members
   * are identified by the phone number on their DoubleTick account.
   *
   * The access mode is always applied. Team members are then updated one by one, and an
   * entry that cannot be applied fails only itself: it is returned in `failed` with a reason
   * and the rest are still updated. An entry fails when its phone number is invalid or
   * repeated in the request, does not belong to a team member of the organisation, or
   * belongs to a team member whose access level cannot be changed (the group creator, or a
   * team member whose role has the "manage channel access" permission, such as owner or
   * admin, who always has full access).
   *
   * Requires the "manage channels" permission and the "manage channel access" permission for
   * this group.
   *
   * Rate limited to 60 requests per minute, per organisation and user.
   *
   * @summary Set group access
   * @throws FetchError<403, types.SetGroupAccessResponse403> Forbidden
   * @throws FetchError<429, types.SetGroupAccessResponse429> Too Many Requests: Rate Limit Exceeded
   */
  setGroupAccess(body: types.SetGroupAccessRequestDto, metadata: types.SetGroupAccessMetadataParam): Promise<FetchResponse<200, types.SetGroupAccessResponseDto>> {
    return this.core.fetch('/groups/{groupId}/access', 'put', body, metadata);
  }

  /**
   * Returns your organization's wallet balance.
   *
   * ### How it works
   * - Returns `balance` and its `currencyCode`.
   * - If the organization has no wallet, both values are `null`.
   *
   * @summary Get wallet balance
   */
  getWalletBalanaceForOrg(): Promise<FetchResponse<200, types.GetWalletBalanceForOrgReponseDto>> {
    return this.core.fetch('/wallet/balance', 'get');
  }

  /**
   * Lists the people on your team with their reporting manager.
   *
   * ### How it works
   * - AI agents are left out unless you send `includeAiAgents=true`. Everyone else on the
   * team is listed, including a member with no phone number.
   * - Each member includes `id`, `name`, `phone`, `email`, `joinDate`, `orgRoleId`,
   * `orgRoleName` and `status`.
   * - `reportingManager` is a list holding the member's manager, or empty for the
   * organization owner.
   * - `isOrganizationOwner` marks the organization owner.
   *
   * @summary Get Team
   * @throws FetchError<401, types.GetTeamResponse401> Unauthorized
   */
  getTeam(metadata?: types.GetTeamMetadataParam): Promise<FetchResponse<200, types.GetTeamResponseDto>> {
    return this.core.fetch('/team', 'get', metadata);
  }

  /**
   * Moves a team member so they report to a different reporting manager.
   *
   * ### Before you call
   * - `memberPhoneNumber` and `reportingManagerPhoneNumber` are required, with country code.
   * - The new manager must already be a reporting manager; use **Make a team member a
   * reporting manager** first if not.
   *
   * ### How it works
   * - If the new manager currently reports to the member, the member moves under the new
   * manager and the new manager moves up to the member's managers.
   * - Fails if either user does not exist, both numbers are the same, or the member already
   * reports to that manager.
   * - Fails if the new manager is lower in the member's own reporting chain.
   * - Returns `success: true` on success.
   *
   * @summary Change reporting manager
   * @throws FetchError<400, types.ChangeReportingManagerResponse400> Incorrect payload
   * @throws FetchError<401, types.ChangeReportingManagerResponse401> Unauthorized
   * @throws FetchError<422, types.ChangeReportingManagerResponse422> One or more user does not exist.
   */
  changeReportingManager(body: types.ChangeReportingManagerDto): Promise<FetchResponse<200, types.ChangeReportingManagerResponseDto>> {
    return this.core.fetch('/team-member/reporting-manager', 'patch', body);
  }

  /**
   * Changes a team member's organization role, their role on one or more WhatsApp numbers,
   * or both.
   *
   * ### Before you call
   * - The API key's user needs permission to manage roles.
   * - `memberPhoneNumber` (with country code) is required; send `orgRole`, `wabaRoles`, or
   * both.
   * - Reference each role by exactly one of `roleId` or `roleName`, as returned by **Get all
   * roles**.
   * - Each `wabaRoles` entry needs a `wabaNumber`; the same number cannot appear twice.
   *
   * ### How it works
   * - An invalid `orgRole` fails the whole request; the organization owner's org role cannot
   * be changed.
   * - `wabaRoles` entries apply independently: valid ones are listed under
   * `wabaRoles.added`, failed ones under `wabaRoles.errored` with a reason.
   * - If a `roleName` matches more than one role, that entry fails; use `roleId` instead.
   * - Setting the role the member already has is not an error.
   * - The response returns `orgRoleId` and `orgRoleName` only when `orgRole` was sent.
   *
   * @summary Change Team Member Role
   * @throws FetchError<400, types.ChangeTeamMemberRoleResponse400> Incorrect payload
   * @throws FetchError<401, types.ChangeTeamMemberRoleResponse401> Unauthorized
   * @throws FetchError<422, types.ChangeTeamMemberRoleResponse422> The team member, role, or WABA could not be resolved.
   */
  changeTeamMemberRole(body: types.ChangeTeamMemberRoleDto): Promise<FetchResponse<200, types.ChangeTeamMemberRoleResponseDto>> {
    return this.core.fetch('/team-member/role', 'patch', body);
  }

  /**
   * Makes a team member a reporting manager and places other members under them.
   *
   * ### Before you call
   * - `reportingManagerPhoneNumber` (with country code) is required and must belong to an
   * existing team member.
   * - `teamMemberPhoneNumbers` lists existing members to place under them; required if the
   * member is not already a reporting manager.
   *
   * ### How it works
   * - If the member is already a reporting manager and no members are sent, nothing changes
   * and `success: true` is returned.
   * - Fails if any phone number does not belong to an existing user.
   * - The organization owner, or the new manager themself, cannot be placed under the new
   * manager.
   * - Returns `success: true` on success.
   *
   * @summary Make a team member a reporting manager
   * @throws FetchError<400, types.MakeTeamMemberReportingManagerResponse400> Incorrect payload
   * @throws FetchError<401, types.MakeTeamMemberReportingManagerResponse401> Unauthorized
   * @throws FetchError<422, types.MakeTeamMemberReportingManagerResponse422> Unprocessable Entity
   */
  makeTeamMemberReportingManager(body: types.MakeTeamMemberReportingManagerDto): Promise<FetchResponse<201, types.MakeTeamMemberReportingManagerResponseDto>> {
    return this.core.fetch('/team-member/make-reporting-manager', 'post', body);
  }

  /**
   * Removes a team member from your organization.
   *
   * ### Before you call
   * - `memberPhoneNumber` (with country code) is required.
   * - The organization owner and bot users cannot be removed.
   *
   * ### How it works
   * - Chats assigned to the member are unassigned and their access to WhatsApp numbers is
   * removed.
   * - If the member was a reporting manager, their team members move to the member's own
   * manager.
   * - Fails if no user has that number or they are not part of your organization.
   * - Returns `success: true` on success.
   *
   * @summary Remove team member
   * @throws FetchError<400, types.RemoveTeamMemberResponse400> Incorrect payload
   * @throws FetchError<401, types.RemoveTeamMemberResponse401> Unauthorized
   * @throws FetchError<422, types.RemoveTeamMemberResponse422> User not found
   */
  removeTeamMember(body: types.RemoveTeamMemberDto): Promise<FetchResponse<200, types.RemoveTeamMemberResponseDto>> {
    return this.core.fetch('/team-member', 'delete', body);
  }

  /**
   * Adds or invites team members and places them under a reporting manager.
   *
   * ### Before you call
   * - `reportingManagerPhoneNumber` (with country code) must belong to a current member of
   * your organization.
   * - Each member needs `name`, `phone` (with country code), `orgRoleId` and `wabaAccess`;
   * `email` is optional.
   * - Each `wabaAccess` entry needs a `wabaNumber` your organization owns and a
   * `wabaRoleId`.
   * - Get `orgRoleId` and `wabaRoleId` from **Get all roles**.
   * - Your plan must allow the resulting number of team members.
   *
   * ### How it works
   * - New people are invited; unless `sendInviteMessage` is `false`, they get the invite on
   * WhatsApp.
   * - Set `addToTeamDirectly` to `true` to add the member without an invite and place them
   * under the reporting manager.
   * - Fails before any change if a role ID or WhatsApp number is invalid.
   * - Returns `success: true` on success.
   *
   * @summary Add member under reporting manager
   * @throws FetchError<400, types.AddMemberUnderReportingManagerResponse400> Incorrect payload
   * @throws FetchError<401, types.AddMemberUnderReportingManagerResponse401> Unauthorized
   * @throws FetchError<422, types.AddMemberUnderReportingManagerResponse422> Reporting manager does not exist.
   */
  addMemberUnderReportingManager(body: types.AddMembersUnderReportManagerDto): Promise<FetchResponse<200, types.AddMembersUnderReportManagerResponseDto>> {
    return this.core.fetch('/team/members', 'post', body);
  }

  /**
   * Gets the details of one team member by phone number.
   *
   * ### Before you call
   * - `agentNumber` (with country code) is required.
   *
   * ### How it works
   * - Returns the member's `id`, `name`, `phone`, `email`, `joinDate`, `orgRoleId`,
   * `orgRoleName` and `status`.
   * - `wabaRoles` lists each WhatsApp number the member can access, with its role.
   * - `reportingManager` lists the member's direct manager; `isOrganizationOwner` marks the
   * owner.
   * - Returns not found if no member of your organization has that number.
   *
   * @summary Get Team Member Details
   * @throws FetchError<400, types.GetTeamMemberDetailsResponse400> Invalid request parameters
   * @throws FetchError<401, types.GetTeamMemberDetailsResponse401> Unauthorized
   * @throws FetchError<404, types.GetTeamMemberDetailsResponse404> Team member not found
   * @throws FetchError<422, types.GetTeamMemberDetailsResponse422> Unprocessable Entity
   */
  getTeamMemberDetails(metadata: types.GetTeamMemberDetailsMetadataParam): Promise<FetchResponse<200, types.GetTeamMemberDetailsResponse200>> {
    return this.core.fetch('/team/member', 'get', metadata);
  }

  /**
   * Lists the organization roles and WhatsApp number roles you can give team members.
   *
   * ### How it works
   * - Includes the default roles and your organization's custom roles, marked by
   * `isCustomRole`.
   * - `type` is `ORG` for organization roles and `WHATSAPP` for WhatsApp number roles.
   * - Each role includes its `permissions`.
   * - Use the role `id` or `name` in **Change Team Member Role** and **Add member under
   * reporting manager**.
   *
   * @summary Get all roles
   * @throws FetchError<401, types.GetAllRolesResponse401> Unauthorized
   * @throws FetchError<422, types.GetAllRolesResponse422> Roles not found
   */
  getAllRoles(): Promise<FetchResponse<200, types.GetAllRolesResponseDto>> {
    return this.core.fetch('/roles', 'get');
  }

  /**
   * Uploads a media file and returns a URL you can use in messages.
   *
   * ### Before you call
   * - Send the file as `multipart/form-data` in the `file` field.
   * - The file type must be one that WhatsApp supports, and the file must be within
   * WhatsApp's size limit for that type.
   *
   * ### How it works
   * - Returns `mediaUrl` and `expiresIn` (in seconds).
   * - The URL expires and the file is deleted after 1 day, so send your message before then.
   * - Returns 400 if the file type is not supported or the file is too large.
   *
   * @summary Upload Media
   * @throws FetchError<401, types.UploadMediaResponse401> Unauthorized
   * @throws FetchError<402, types.UploadMediaResponse402> File Size Exceeds max file size.
   * @throws FetchError<403, types.UploadMediaResponse403> File Type not supported.
   */
  uploadMedia(body?: types.UploadMediaBodyParam): Promise<FetchResponse<201, types.UploadMediaResponseDto>> {
    return this.core.fetch('/media/upload', 'post', body);
  }

  /**
   * Registers a webhook URL that receives the chosen events for one or more of your WhatsApp
   * numbers.
   *
   * ### Before you call
   * - The API key's user needs permission to add webhooks.
   * - `name`, `url`, `method`, `webhookEvents` and `wabaNumbers` are required.
   * - All `wabaNumbers` must be channels of the same type.
   *
   * ### How it works
   * - `validWebhooks` lists the number and event pairs that were registered.
   * - Each event on a number allows 5 webhook URLs by default; numbers already at that limit
   * are skipped and listed in `invalidWebhooks`.
   * - `invalidWabaNumbers` lists numbers not found in your organization; fails if none are
   * found.
   * - Get the new webhook's `webhookId` from **Get Webhooks**.
   *
   * ### Instagram referrals
   * - `REFERRAL_RECEIVED` fires on Instagram channels when a customer reaches you from a
   * Click-to-Direct ad, an Instagram Shop product or an `ig.me` link with a `ref`.
   * - Ad and product referrals arrive with the customer's message, which also gets a
   * `referral` object in its `MESSAGE_RECEIVED`. An `ig.me` link opened in an existing
   * conversation has no message, so only `REFERRAL_RECEIVED` is sent.
   * - Payload: `from`, `to`, `handle`, `channelHandle`, `channelType` (`INSTAGRAM`),
   * `integrationType`, `dtCustomerId`, `contact.name`, `receivedAt`, `dtMessageId` and
   * `referral`. `dtMessageId` is the DoubleTick message the referral belongs to: the
   * customer's message for an ad or product, the conversation's system message for an
   * `ig.me` link. It stays the same if the event is sent again, so you can use it to drop
   * duplicates. Ad and product referrals also carry `messageId`, the Instagram message ID.
   * - `referral` uses the keys of WhatsApp click-to-WhatsApp referrals: `source_type` (`ad`,
   * `product` or `link`), `source_id` (the ad or product ID), `headline`, `media_type`,
   * `image_url`, `post_id`, `product_id`, `ref` and `source`. Keys Instagram does not send
   * are left out. A `ref` outside Instagram's format (letters, digits, `-`, `_` and `=`, up
   * to 2,083 characters) is left out, so an `ig.me` link with such a `ref` sends no event.
   * - Example `referral` for an ad: `{"source_type": "ad", "source_id": "120210000000001",
   * "headline": "Summer sale", "media_type": "image", "image_url": "https://...", "ref":
   * "summer_sale"}`
   *
   * @summary Register New Webhook
   * @throws FetchError<400, types.RegisterWebhookResponse400> Incorrect payload
   * @throws FetchError<401, types.RegisterWebhookResponse401> Unauthorized
   */
  registerWebhook(body: types.EditPublicWebhookBodyDto): Promise<FetchResponse<201, types.RegisterPublicWebhookResponseV2>> {
    return this.core.fetch('/v2/webhook/register', 'post', body);
  }

  /**
   * Lists the webhooks registered for your organization.
   *
   * ### Before you call
   * - The API key's user needs permission to view webhooks.
   *
   * ### How it works
   * - Each webhook includes `webhookId`, `name`, `url`, `eventTypes`, `wabaNumbers`,
   * `integrationCount` and `createdBy`.
   * - Only connected WhatsApp numbers are included.
   * - Sort with `sortBy` (`name`, `url`, `createdBy`, `integrationCount`) and
   * `sortDirection`; the default is `name`, `DESC`.
   * - Use `webhookId` with **Edit Webhooks** and **Delete Webhooks**.
   *
   * @summary Get Webhooks
   * @throws FetchError<400, types.GetWebhooksResponse400> Incorrect payload
   * @throws FetchError<401, types.GetWebhooksResponse401> Unauthorized
   */
  getWebhooks(metadata?: types.GetWebhooksMetadataParam): Promise<FetchResponse<201, types.FetchWebhooksQueryResponseV2>> {
    return this.core.fetch('/v2/webhooks', 'get', metadata);
  }

  /**
   * Deletes a webhook from all your WhatsApp numbers.
   *
   * ### Before you call
   * - The API key's user needs permission to delete webhooks.
   * - `webhookId` is required; get it from **Get Webhooks**.
   *
   * ### How it works
   * - The webhook stops receiving events on every number it was registered for.
   * - Fails if the webhook does not belong to your organization.
   *
   * @summary Delete Webhooks
   * @throws FetchError<400, types.DeleteWebhooksResponse400> Incorrect payload
   * @throws FetchError<401, types.DeleteWebhooksResponse401> Unauthorized
   */
  deleteWebhooks(body: types.DeregisterWebhooksDtoV2): Promise<FetchResponse<201, types.DeleteWebhooksResponse201>> {
    return this.core.fetch('/v2/webhook/deregister', 'delete', body);
  }

  /**
   * Replaces the settings, events and WhatsApp numbers of an existing webhook.
   *
   * ### Before you call
   * - The API key's user needs permission to add webhooks.
   * - Get `webhookId` from **Get Webhooks**.
   * - Send the full webhook, as in **Register New Webhook**: `name`, `url`, `method`,
   * `webhookEvents` and `wabaNumbers` are required.
   * - All `wabaNumbers` must be channels of the same type.
   *
   * ### How it works
   * - The events and numbers you send replace the previous ones.
   * - If the URL is unchanged and you omit `headers` or `authorization`, the saved values
   * are kept.
   * - If any number would exceed the URL limit for an event, nothing changes and the pairs
   * are listed in `invalidWebhooks`.
   * - `invalidWabaNumbers` lists numbers not found in your organization.
   * - Fails if the webhook does not belong to your organization.
   *
   * @summary Edit Webhooks
   * @throws FetchError<400, types.EditWebhooksResponse400> Incorrect payload
   * @throws FetchError<401, types.EditWebhooksResponse401> Unauthorized
   */
  editWebhooks(body: types.EditPublicWebhookBodyDto, metadata: types.EditWebhooksMetadataParam): Promise<FetchResponse<201, types.RegisterPublicWebhookResponseV2>> {
    return this.core.fetch('/v2/webhook/{webhookId}', 'post', body, metadata);
  }

  /**
   * Assign a customer's chat on a WhatsApp number or Instagram account to a team member.
   *
   * ### Before you call
   * - `assignedUserPhoneNumber` is required, with country code.
   * - For WhatsApp, `customerPhoneNumber` and `wabaNumber` are required, each a valid number
   * with country code. `wabaNumber` must be connected to your account.
   * - For Instagram, set `channelType` to `INSTAGRAM`; `customerHandle` and `channelHandle`
   * (usernames, without the `@`) are required. The account must be connected.
   * - The team member must belong to your account and have access to that WhatsApp number or
   * Instagram account.
   *
   * ### How it works
   * - On WhatsApp, if the customer or chat does not exist yet, it is created. An Instagram
   * customer is never created: it must have messaged your account, or the request returns
   * 404.
   * - The request fails if the team member is at their chat capacity.
   * - The response returns the team member's `name`, `email` and `phone`.
   *
   * @summary Assign team member to customer
   * @throws FetchError<400, types.AssignTeamMemberToCustomerResponse400> Incorrect payload
   * @throws FetchError<401, types.AssignTeamMemberToCustomerResponse401> Unauthorized
   * @throws FetchError<403, types.AssignTeamMemberToCustomerResponse403> Access forbidden
   * @throws FetchError<404, types.AssignTeamMemberToCustomerResponse404> Resource not found
   * @throws FetchError<422, types.AssignTeamMemberToCustomerResponse422> Unprocessable Entity
   */
  assignTeamMemberToCustomer(body: types.AssignTeamMemberCustomerDto): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/customer/assign', 'post', body);
  }

  /**
   * Check whether the 24-hour customer service window is open for a customer on a WhatsApp
   * number or Instagram account.
   *
   * ### Before you call
   * - For WhatsApp, `customerPhoneNumber` and `wabaNumber` are required, with country code.
   * - For Instagram, set `channelType` to `INSTAGRAM`; `customerHandle` and `channelHandle`
   * (usernames, without the `@`) are required.
   *
   * ### How it works
   * - `isOpen` is `true` if the customer messaged in the last 24 hours. You can then send
   * any message type.
   * - When `isOpen` is `false`, only template messages can be sent on WhatsApp, and no
   * message on Instagram.
   * - The response echoes `customerPhoneNumber` and `wabaNumber`, or for Instagram
   * `channelType`, `customerHandle` and `channelHandle`.
   * - Returns 404 if there is no chat between that customer and channel.
   *
   * @summary Get chat window status
   * @throws FetchError<400, types.GetChatWindowStatusResponse400> Incorrect payload
   * @throws FetchError<401, types.GetChatWindowStatusResponse401> Unauthorized
   * @throws FetchError<404, types.GetChatWindowStatusResponse404> Chat or WABA number not found
   */
  getChatWindowStatus(metadata?: types.GetChatWindowStatusMetadataParam): Promise<FetchResponse<200, types.GetChatWindowStatusResponse200>> {
    return this.core.fetch('/chat/status', 'get', metadata);
  }

  /**
   * Add a note to a customer chat or a WhatsApp group chat.
   *
   * ### Before you call
   * - `note` is required.
   * - For a customer chat, send `to` (customer number) and `from` (your WhatsApp number),
   * both with country code.
   * - For a WhatsApp group chat, send `groupId` instead.
   * - `entities` is optional: users or teams to mention, each with `entityType` (`USER` or
   * `TEAM`) and `entityId`.
   *
   * ### How it works
   * - If the customer or the chat does not exist yet, it is created.
   * - Mentioned users and teams are notified.
   * - A `note-created` webhook event is sent.
   * - The response is the created note. Use its `id` with **Get Note**, **Update Note** and
   * **Delete Note**.
   * - Returns 404 if `from` is not one of your WhatsApp numbers.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Create Note
   * @throws FetchError<400, types.CreateNoteResponse400> Incorrect payload
   * @throws FetchError<401, types.CreateNoteResponse401> Unauthorized
   * @throws FetchError<404, types.CreateNoteResponse404> WABA, customer or chat not found
   * @throws FetchError<429, types.CreateNoteResponse429> Too Many Requests: Rate Limit Exceeded
   */
  createNote(body: types.CreatePublicNoteDto): Promise<FetchResponse<201, types.PublicNoteResponseDto>> {
    return this.core.fetch('/notes', 'post', body);
  }

  /**
   * List the notes on a customer chat or a WhatsApp group chat, page by page.
   *
   * ### Before you call
   * - For a customer chat, send `to` (customer number) and `from` (your WhatsApp number),
   * both with country code.
   * - For a WhatsApp group chat, send `groupId` instead.
   * - `limit` is optional; the default is 30.
   *
   * ### How it works
   * - The response has `notes`, `hasMore`, `lastNoteId` and `lastNoteDate`.
   * - For the next page, send `lastNoteId` and `lastNoteDate` from the previous response.
   * - Returns 404 if the WhatsApp number, customer or chat is not found.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary List Notes
   * @throws FetchError<400, types.ListNotesResponse400> Incorrect payload
   * @throws FetchError<401, types.ListNotesResponse401> Unauthorized
   * @throws FetchError<404, types.ListNotesResponse404> WABA, customer or chat not found
   * @throws FetchError<429, types.ListNotesResponse429> Too Many Requests: Rate Limit Exceeded
   */
  listNotes(metadata?: types.ListNotesMetadataParam): Promise<FetchResponse<200, types.GetPublicNotesResponseDto>> {
    return this.core.fetch('/notes', 'get', metadata);
  }

  /**
   * Change the text of an existing note.
   *
   * ### Before you call
   * - `id` is required: the note ID from **Create Note** or **List Notes**.
   * - `note` is required: the new text.
   *
   * ### How it works
   * - The note text is replaced with `note`.
   * - A `note-updated` webhook event is sent.
   * - The response is the updated note.
   * - Returns 404 if the note is not found.
   *
   * @summary Update Note
   * @throws FetchError<400, types.UpdateNoteResponse400> Incorrect payload
   * @throws FetchError<401, types.UpdateNoteResponse401> Unauthorized
   * @throws FetchError<404, types.UpdateNoteResponse404> Note not found
   */
  updateNote(body: types.UpdatePublicNoteDto): Promise<FetchResponse<201, types.PublicNoteResponseDto>> {
    return this.core.fetch('/notes', 'patch', body);
  }

  /**
   * Delete a note.
   *
   * ### Before you call
   * - `id` is required: the note ID from **Create Note** or **List Notes**.
   *
   * ### How it works
   * - A `note-deleted` webhook event is sent.
   * - Returns 404 if the note is not found.
   *
   * @summary Delete Note
   * @throws FetchError<400, types.DeleteNoteResponse400> Incorrect payload
   * @throws FetchError<401, types.DeleteNoteResponse401> Unauthorized
   * @throws FetchError<404, types.DeleteNoteResponse404> Note not found
   */
  deleteNote(body: types.DeletePublicNoteDto): Promise<FetchResponse<201, types.DeleteNoteResponse201>> {
    return this.core.fetch('/notes', 'delete', body);
  }

  /**
   * Get a single note by its ID.
   *
   * ### Before you call
   * - `id` is required: the note ID from **Create Note** or **List Notes**.
   *
   * ### How it works
   * - The response is the note.
   * - Returns 404 if the note is not found.
   *
   * @summary Get Note
   * @throws FetchError<400, types.GetNoteResponse400> Incorrect payload
   * @throws FetchError<401, types.GetNoteResponse401> Unauthorized
   * @throws FetchError<404, types.GetNoteResponse404> Note not found
   */
  getNote(metadata: types.GetNoteMetadataParam): Promise<FetchResponse<200, types.PublicNoteResponseDto>> {
    return this.core.fetch('/note', 'get', metadata);
  }

  /**
   * Returns an iframe URL that opens the WhatsApp conversation with a contact inside your
   * own application.
   *
   * ### Before you call
   * - `phone` (the contact's number, with country code) is required.
   * - To choose the channel, send `integrationId` or `wabaNumber`. If neither matches a
   * connected channel, your primary connected channel is used.
   *
   * ### How it works
   * - Returns `url`. Use it directly as the iframe `src`.
   * - If the contact doesn't exist yet, it is created.
   * - The URL does not contain the contact's phone number.
   *
   * @summary Embed Chat Conversation
   * @throws FetchError<400, types.GetEmbedUrlResponse400> Incorrect payload
   * @throws FetchError<401, types.GetEmbedUrlResponse401> Unauthorized
   * @throws FetchError<404, types.GetEmbedUrlResponse404> NotFound
   */
  getEmbedUrl(body: types.GetEmbedUrlDto): Promise<FetchResponse<200, types.GetEmbedUrlResponse200>> {
    return this.core.fetch('/embed/url', 'post', body);
  }

  /**
   * Links users in your CRM to the DoubleTick agents they sign in as, so they can open
   * DoubleTick inside your CRM.
   *
   * ### Before you call
   * - `identifier` (your Custom CRM integration) and `mappings` (at least one) are required.
   * - Each mapping has a `crmUserId` (up to 255 characters) and a `doubleTickAgentNumber`.
   * - The Custom CRM integration must be connected and must have a List Users API
   * configured.
   * - Each `crmUserId` must appear in your List Users API response.
   * - Your account needs permission to add integrations.
   * - Write agent numbers with a leading `+` and country code. Numbers without `+` are also
   * tried as Indian numbers.
   *
   * ### How it works
   * - This does the same as mapping agents by hand under Settings → Integrations → Custom
   * CRM.
   * - Until a CRM user is mapped, creating an embed login for them fails with 403
   * `user_not_mapped`.
   * - Before mapping, DoubleTick calls your List Users API. If that call fails, this
   * endpoint returns 502.
   * - Each row is handled separately, and the response is 200 even if every row fails. Read
   * `mapped` and `failed`, not just the status code.
   * - Failed rows are listed in `failures` with a reason: `invalid_phone_number`,
   * `duplicate_crm_user`, `crm_user_not_found`, `agent_not_found` or `agent_already_mapped`.
   * - Only the first 100 failed rows are listed. When there are more, `failuresTruncated` is
   * true.
   * - You can safely re-send a batch. A new mapping replaces that CRM user's earlier one,
   * including a mapping set by hand in the dashboard.
   * - An agent can belong to only one CRM user. `agent_already_mapped` includes
   * `ownedByCrmUserId`, the CRM user who holds that agent now.
   * - Conflicts are checked against the mappings as they were before the call. A chain (A
   * takes B's agent while B moves) needs the batch sent twice. A straight swap must be done
   * in the dashboard.
   * - This endpoint cannot remove a mapping.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Map your CRM users to DoubleTick agents
   * @throws FetchError<429, types.SetCustomCrmUserMappingsResponse429> Too Many Requests
   */
  setCustomCrmUserMappings(body: types.SetCustomCrmUserMappingsBodyParam): Promise<FetchResponse<200, types.SetCustomCrmUserMappingsResponse200>> {
    return this.core.fetch('/channel/custom-crm/user-mapping', 'put', body);
  }

  /**
   * Creates a quick reply that team members can insert in chats by its shortcut.
   *
   * ### Before you call
   * - The API key's user needs permission to manage quick replies.
   * - `shortcut` (1 to 30 characters) and `rawMessage` are required.
   * - `rawMessage.messageType` is `text`, `media` or `interactive`.
   * - `accessTo` is optional: `everyone` (default), `me`, or a team member's phone number
   * with country code.
   *
   * ### How it works
   * - Fails if a quick reply with the same shortcut already exists.
   * - The response returns the quick reply, with `accessTo` and `createdBy` shown as names.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Create Quick Reply
   * @throws FetchError<429, types.CreateQuickReplyV2Response429> Too Many Requests: Rate Limit Exceeded
   */
  createQuickReplyV2(body: types.CreateQuickReplyV2BodyParam): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/quick-replies', 'post', body);
  }

  /**
   * Lists the quick replies available to the API key's user.
   *
   * ### How it works
   * - Returns quick replies shared with everyone or with the API key's user; set `accessTo`
   * to `me` for only the ones they created.
   * - `searchTerm` matches part of the shortcut.
   * - Returns up to 30 quick replies, most recently updated first.
   * - `paginationOptions.hasMore` tells you if more quick replies exist.
   *
   * @summary Get Quick Replies
   */
  getQuickRepliesV2(metadata?: types.GetQuickRepliesV2MetadataParam): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/quick-replies', 'get', metadata);
  }

  /**
   * Gets one quick reply by its shortcut.
   *
   * ### Before you call
   * - `shortcut` is required.
   *
   * ### How it works
   * - Only quick replies shared with everyone or with the API key's user are found.
   * - Returns an empty object if no matching quick reply is found.
   *
   * ### Rate limit
   * - 300 requests per minute.
   *
   * @summary Get Quick Reply Details
   * @throws FetchError<429, types.GetQuickReplyDetailsV2Response429> Too Many Requests: Rate Limit Exceeded
   */
  getQuickReplyDetailsV2(metadata: types.GetQuickReplyDetailsV2MetadataParam): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/quick-replies/details', 'get', metadata);
  }

  /**
   * Updates the quick reply with the given shortcut.
   *
   * ### Before you call
   * - The API key's user needs permission to manage quick replies.
   * - Send `shortcut` and `rawMessage` in the body; they replace the current values.
   * - Omit `accessTo` to keep the current visibility.
   *
   * ### How it works
   * - Only quick replies shared with everyone or with the API key's user can be updated.
   * - Returns `{ "updated": 0 }` if no matching quick reply is found.
   * - Only the creator can change `accessTo`.
   * - Fails if the new shortcut is already used by another quick reply.
   * - The response returns the updated quick reply.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Update Quick Reply
   * @throws FetchError<429, types.UpdateQuickReplyV2Response429> Too Many Requests: Rate Limit Exceeded
   */
  updateQuickReplyV2(body: types.UpdateQuickReplyV2BodyParam, metadata: types.UpdateQuickReplyV2MetadataParam): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/quick-replies/{shortcut}', 'put', body, metadata);
  }

  /**
   * Deletes the quick reply with the given shortcut.
   *
   * ### Before you call
   * - The API key's user needs permission to manage quick replies.
   *
   * ### How it works
   * - Only quick replies shared with everyone or with the API key's user can be deleted.
   * - Returns not found if no matching quick reply exists.
   *
   * @summary Delete Quick Reply
   */
  deleteQuickReplyV2(metadata: types.DeleteQuickReplyV2MetadataParam): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/quick-replies/{shortcut}', 'delete', metadata);
  }

  /**
   * Clears all messages from a chat between one of your channels and a customer.
   *
   * ### Before you call
   * - `from` (your channel number) and `to` (the customer number) are required.
   * - Your account needs permission to delete chats.
   *
   * ### How it works
   * - This runs in the background. A successful call returns `success: true` with the
   * message "Added in queue for deletion."
   * - If there is no chat between the two numbers, the call still returns `success: true`,
   * with the message "Chat not found".
   *
   * @summary Clear chat messages
   */
  clearChatMessagesV2(body: types.ClearChatMessagesBodyDtoV2): Promise<FetchResponse<200, types.ClearChatMessagesV2Response200>> {
    return this.core.fetch('/conversation/chat/messages', 'delete', body);
  }

  /**
   * Adds team members as collaborators on a one-to-one customer chat.
   *
   * ### Before you call
   * - Identify the chat with `from` (your WhatsApp Business number) and `to` (the customer's
   * number); `+` and spaces are stripped before matching.
   * - `agentNumbers` needs at least one entry; each must be the phone number on a team
   * member's profile in your organization.
   * - You must have access to read the chat.
   *
   * ### How it works
   * - Matched team members are added; existing collaborators are kept.
   * - If more than one chat matches `from` and `to`, the most recently updated one is used.
   * - The response lists `success` (`number`, `name`) and `failed` (`number`) for each
   * number you sent.
   * - Fails with `400` if no chat matches `from` and `to`.
   *
   * ### Rate limit
   * - 10 requests per minute.
   *
   * @summary Add chat collaborators
   * @throws FetchError<429, types.PublicChatCollaboratorsAddResponse429> Too Many Requests
   */
  publicChatCollaboratorsAdd(body: types.PublicChatCollaboratorsAddRemoveBodyDto): Promise<FetchResponse<200, types.PublicChatCollaboratorsAddRemoveResponseDto>> {
    return this.core.fetch('/collaborators/add', 'post', body);
  }

  /**
   * Removes team members from the collaborators of a one-to-one customer chat.
   *
   * ### Before you call
   * - Identify the chat with `from` (your WhatsApp Business number) and `to` (the customer's
   * number); `+` and spaces are stripped before matching.
   * - `agentNumbers` needs at least one entry; each must be the phone number on a team
   * member's profile in your organization.
   * - You must have access to read the chat.
   *
   * ### How it works
   * - Matched team members are removed; other collaborators stay.
   * - `success` and `failed` show which numbers matched a team member, not whether that
   * member was a collaborator.
   * - If more than one chat matches `from` and `to`, the most recently updated one is used.
   * - Fails with `400` if no chat matches `from` and `to`.
   *
   * ### Rate limit
   * - 10 requests per minute.
   *
   * @summary Remove chat collaborators
   * @throws FetchError<429, types.PublicChatCollaboratorsRemoveResponse429> Too Many Requests
   */
  publicChatCollaboratorsRemove(body: types.PublicChatCollaboratorsAddRemoveBodyDto): Promise<FetchResponse<200, types.PublicChatCollaboratorsAddRemoveResponseDto>> {
    return this.core.fetch('/collaborators/remove', 'post', body);
  }

  /**
   * Sets a team member's availability status.
   *
   * ### Before you call
   * - Agent Availability must be enabled for your organization, otherwise the request fails
   * with `400`.
   * - `phone` identifies the team member; `+` and spaces are stripped, then it must match
   * the phone on their profile.
   * - `status` must be `ONLINE`, `OFFLINE` or `ON_BREAK`.
   *
   * ### How it works
   * - Fails with `400` if no team member, or more than one, has that phone.
   * - The response returns `success` and the member's `previousStatus`.
   * - When the status changes, an `ASSIGNED_AGENT_STATUS_CHANGED` webhook is sent for each
   * WhatsApp number where the member has assigned chats.
   * - Sending the current status again changes nothing and sends no webhook.
   *
   * ### Rate limit
   * - 120 requests per minute.
   *
   * @summary Set agent ONLINE/OFFLINE
   * @throws FetchError<429, types.PublicAgentStatusResponse429> Too Many Requests
   */
  publicAgentStatus(body: types.PublicAgentStatusBodyDto): Promise<FetchResponse<200, types.PublicAgentStatusResponseDto>> {
    return this.core.fetch('/agent/status', 'post', body);
  }

  /**
   * Returns an AI summary of a one-to-one conversation over a date range, as up to 3 topics,
   * each with its own `id`.
   *
   * ### Before you call
   * - Chat Summary must be enabled for your organization.
   *
   * ### How it works
   * - New messages in the range update the summary and give its topics new ids; `summaryId`
   * stays the same.
   * - Each new summary uses AI credits; the request fails with `422` when they run out.
   *
   * ### Rate limit
   * - 10 requests per minute.
   *
   * @summary Get AI Summary of a Chat
   * @throws FetchError<400, types.GetChatAiSummaryResponse400> Bad Request
   * @throws FetchError<401, types.GetChatAiSummaryResponse401> Unauthorized
   * @throws FetchError<403, types.GetChatAiSummaryResponse403> Forbidden
   * @throws FetchError<404, types.GetChatAiSummaryResponse404> Not Found
   * @throws FetchError<422, types.GetChatAiSummaryResponse422> Unprocessable Entity
   * @throws FetchError<429, types.GetChatAiSummaryResponse429> Too Many Requests
   */
  getChatAiSummary(metadata: types.GetChatAiSummaryMetadataParam): Promise<FetchResponse<200, types.ChatAiSummaryResponseDto>> {
    return this.core.fetch('/channel/chat/ai-summary', 'get', metadata);
  }

  /**
   * Returns the AI summary of a PSTN or WhatsApp call.
   *
   * ### Before you call
   * - `callId` must be a PSTN or WhatsApp call in your organization, otherwise the request
   * fails with `404`.
   * - For a PSTN call, PSTN calling must be enabled for your organization, otherwise the
   * request fails with `403`.
   *
   * ### How it works
   * - `202` means the call is still live or the summary is still being generated; retry
   * after a few seconds.
   * - An ended call can stay `202` for up to about 10 minutes while its recording or
   * transcript arrives.
   * - The response has `callId`, `channel`, `callType`, `direction`, the call's numbers,
   * `callStartTime`, `callEndTime` and `summary` (`recap`, `keyPoints`, `nextSteps`).
   * - `agentNumber` is left out when no person handled the call.
   * - `422` with reason `INSUFFICIENT_AI_CREDITS` means your AI credits ran out; any other
   * `422` means no summary will ever be made, so stop retrying.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Get AI Summary of a Call
   * @throws FetchError<400, types.PublicApiErrorResponseDto> Bad Request
   * @throws FetchError<401, types.PublicApiErrorResponseDto> Unauthorized
   * @throws FetchError<403, types.PublicApiErrorResponseDto> Forbidden
   * @throws FetchError<404, types.PublicApiErrorResponseDto> Not Found
   * @throws FetchError<422, types.PublicApiErrorResponseDto> Summary could not be generated for this call.
   * @throws FetchError<429, types.GetPstnCallAiSummaryResponse429> Too Many Requests
   */
  getPstnCallAiSummary(metadata: types.GetPstnCallAiSummaryMetadataParam): Promise<FetchResponse<200, types.PstnCallAiSummaryResponseDto> | FetchResponse<202, types.GetPstnCallAiSummaryResponse202>> {
    return this.core.fetch('/v1/call/ai-summary', 'get', metadata);
  }

  /**
   * Returns the English transcript of one voice note from a WhatsApp chat or group.
   *
   * ### Before you call
   * - `messageId` is DoubleTick's message id: `dtMessageId` in the inbound message webhook,
   * or `messageId` in the send message response and in the message status webhooks. The
   * WhatsApp message id (`wamid`) fails with `400`.
   * - The API key's user must be able to read the chat or group, otherwise the request fails
   * with `401`.
   * - Voice notes in WhatsApp groups work the same way, by `messageId`. Only the `200` body
   * differs: it has `groupId`, `dtGroupId`, `groupName`, `senderPhone` and `senderName`
   * instead of `customerPhone`.
   *
   * ### How it works
   * - This API only reads transcripts; it never starts one and never uses AI credits.
   * Transcripts are made when **AI call & audio note transcription** is on in Settings → AI
   * features, or when a team member generates one from the chat.
   * - `202` means the transcript is being generated; retry after the `Retry-After` header
   * (15 seconds).
   * - Most transcripts are ready about 40 seconds after the voice note arrives, so wait that
   * long after the webhook before the first call.
   * - `404` with reason `TRANSCRIPT_NOT_AVAILABLE` means the voice note has no transcript
   * and none is being made. In the first 2 minutes after DoubleTick receives a voice note,
   * the API answers `202` instead when automatic transcription will pick it up.
   * - `422` with `NO_SPEECH` (no words in the audio) or `TRANSCRIPTION_FAILED`
   * (`extraData.errorReason` says why) means no transcript could be made. Stop retrying; a
   * team member can still generate it from the chat.
   * - `422` with `TRANSCRIPT_STALLED` means the transcript has taken over 30 minutes. It may
   * still be made, so check again later.
   *
   * ### Rate limit
   * - 30 requests per minute for your organization, shared by all voice notes.
   *
   * @summary Get Transcript of a Voice Note
   * @throws FetchError<400, types.PublicApiErrorResponseDto> Bad Request
   * @throws FetchError<401, types.PublicApiErrorResponseDto> Unauthorized
   * @throws FetchError<403, types.PublicApiErrorResponseDto> Forbidden: the API key is invalid or revoked, the caller's IP is not allowlisted, or
   * browser access is disabled. Answered by the gateway.
   * @throws FetchError<404, types.PublicApiErrorResponseDto> Not Found. `reason` is `MESSAGE_NOT_FOUND`, `CHANNEL_NOT_SUPPORTED` or
   * `TRANSCRIPT_NOT_AVAILABLE`.
   * @throws FetchError<422, types.PublicApiErrorResponseDto> `reason` is `NO_SPEECH` or `TRANSCRIPTION_FAILED` (no transcript could be made), or
   * `TRANSCRIPT_STALLED` (over 30 minutes; it may still be made, so check again later).
   * @throws FetchError<429, types.GetVoiceNoteTranscriptResponse429> Too Many Requests
   */
  getVoiceNoteTranscript(metadata: types.GetVoiceNoteTranscriptMetadataParam): Promise<FetchResponse<200, types.VoiceNoteTranscriptResponseDto> | FetchResponse<202, types.GetVoiceNoteTranscriptResponse202>> {
    return this.core.fetch('/channel/chat/voice-note/transcript', 'get', metadata);
  }

  /**
   * Returns an AI summary of a WhatsApp group conversation over a date range, as up to 3
   * topics, each with its own `id`, plus the members who messaged in that range.
   *
   * ### Before you call
   * - Chat Summary must be enabled for your organization.
   *
   * ### How it works
   * - New messages in the range update the summary and give its topics new ids; `summaryId`
   * stays the same.
   * - Each new summary uses AI credits; the request fails with `422` when they run out.
   *
   * ### Rate limit
   * - 10 requests per minute.
   *
   * @summary Get AI Summary of a WhatsApp Group
   * @throws FetchError<400, types.GetWaGroupAiSummaryResponse400> Bad Request
   * @throws FetchError<401, types.GetWaGroupAiSummaryResponse401> Unauthorized
   * @throws FetchError<403, types.GetWaGroupAiSummaryResponse403> Forbidden
   * @throws FetchError<404, types.GetWaGroupAiSummaryResponse404> Not Found
   * @throws FetchError<422, types.GetWaGroupAiSummaryResponse422> Unprocessable Entity
   * @throws FetchError<429, types.GetWaGroupAiSummaryResponse429> Too Many Requests
   */
  getWaGroupAiSummary(metadata: types.GetWaGroupAiSummaryMetadataParam): Promise<FetchResponse<200, types.WaGroupAiSummaryResponseDto>> {
    return this.core.fetch('/channel/wa-group/ai-summary', 'get', metadata);
  }

  /**
   * Fires a custom event from your own systems (for example a CRM or order management tool)
   * for a customer on one of your channels, and see it in Funnel alongside your WhatsApp
   * conversation data.
   *
   * ### Before you call
   * - Enterprise Analytics must be turned on for your organization. If it isn't, contact
   * Support.
   * - The custom event must already exist. `eventName` (3–100 characters) is matched without
   * regard to case.
   * - `wabaNumber` must be one of your channels. `customerPhoneNumber` is required.
   * - `botId` is optional. If you send it, the bot must belong to your organization.
   *
   * ### How it works
   * - The event is queued and processed in the background. The call returns `success: true`.
   * - Returns 404 if the event, bot or channel is not found.
   * - Each organization has a daily cap on fired events (20,000 by default), counted in the
   * organization's timezone. Past the cap, calls fail with 400.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Fire Custom Event
   * @throws FetchError<400, types.FireCustomEventResponse400> Bad Request
   * @throws FetchError<401, types.FireCustomEventResponse401> Unauthorized
   * @throws FetchError<403, types.FireCustomEventResponse403> Forbidden
   * @throws FetchError<404, types.FireCustomEventResponse404> Not Found
   * @throws FetchError<429, types.FireCustomEventResponse429> Too Many Requests
   */
  fireCustomEvent(body: types.FireCustomEventDto): Promise<FetchResponse<201, types.FireCustomEventResponse201>> {
    return this.core.fetch('/custom-events/fire', 'post', body);
  }

  /**
   * Creates a custom event for your organization. Once created, you can send it from your
   * own systems with **Fire Custom Event**, which refers to the event by its `name`.
   *
   * ### Before you call
   * - Enterprise Analytics must be turned on for your organization. If it isn't, the call
   * fails with 403; contact Support.
   * - The API key's user needs the Manage Custom Events permission, otherwise the call fails
   * with 401.
   * - `name` is required (3–100 characters). `description` is optional (up to 1,000
   * characters). Any other field fails with 400.
   *
   * ### How it works
   * - Event names are unique within your organization, without regard to case. A name that
   * is already taken fails with 409.
   * - Each organization can have a limited number of custom events (100 by default). Past
   * the limit, the call fails with 400.
   * - The response returns the new event, with `totalExecutionCount` at 0.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Create Custom Event
   * @throws FetchError<400, types.PublicApiErrorResponseDto> Bad Request
   * @throws FetchError<401, types.PublicApiErrorResponseDto> Unauthorized
   * @throws FetchError<403, types.PublicApiErrorResponseDto> Forbidden
   * @throws FetchError<409, types.PublicApiErrorResponseDto> Conflict
   * @throws FetchError<429, types.CreateCustomEventResponse429> Too Many Requests
   */
  createCustomEvent(body: types.CreateCustomEventDto): Promise<FetchResponse<200, types.CustomEvent>> {
    return this.core.fetch('/channel/custom-events', 'post', body);
  }

  /**
   * Updates the name and/or description of a custom event. The event is identified by its
   * current `name`.
   *
   * ### Before you call
   * - Enterprise Analytics must be turned on for your organization. If it isn't, the call
   * fails with 403; contact Support.
   * - The API key's user needs the Manage Custom Events permission, otherwise the call fails
   * with 401.
   * - `name` is required (3–100 characters): the event's current name. Send at least one of
   * `newName` (3–100 characters) or `description` (up to 1,000 characters). Any other field
   * fails with 400.
   *
   * ### How it works
   * - The event is found by its current `name`, without regard to case, among your
   * organization's live events. Returns 404 if no event matches.
   * - Event names are unique within your organization, without regard to case. Sending your
   * event's own name in a different case as `newName` is fine; a `newName` already used by
   * another event fails with 409.
   * - **Fire Custom Event** refers to the event by name, so after a rename, fire it with the
   * new name.
   * - The response returns the updated event.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Edit Custom Event
   * @throws FetchError<400, types.PublicApiErrorResponseDto> Bad Request
   * @throws FetchError<401, types.PublicApiErrorResponseDto> Unauthorized
   * @throws FetchError<403, types.PublicApiErrorResponseDto> Forbidden
   * @throws FetchError<404, types.PublicApiErrorResponseDto> Not Found
   * @throws FetchError<409, types.PublicApiErrorResponseDto> Conflict
   * @throws FetchError<429, types.EditCustomEventResponse429> Too Many Requests
   */
  editCustomEvent(body: types.UpdateCustomEventDto): Promise<FetchResponse<200, types.CustomEvent>> {
    return this.core.fetch('/channel/custom-events', 'put', body);
  }

  /**
   * Deletes a custom event. The event is identified by its `name`.
   *
   * ### Before you call
   * - Enterprise Analytics must be turned on for your organization. If it isn't, the call
   * fails with 403; contact Support.
   * - The API key's user needs the Manage Custom Events permission, otherwise the call fails
   * with 401.
   * - `name` is required (3–100 characters). Any other field fails with 400.
   * - Send `name` in the JSON request body. Some HTTP clients drop the body on DELETE
   * requests; make sure yours sends it.
   *
   * ### How it works
   * - The event is found by its `name`, without regard to case, among your organization's
   * live events. Returns 404 if no event matches.
   * - An event that is used by a bot can't be deleted; the call fails with 409.
   * `extraData.botNames` lists the bots that use it; remove it from those bots first.
   * - Deleted events are removed from the custom events list in settings and can no longer
   * be fired with **Fire Custom Event**.
   * - The call returns `{ "success": true }`.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Delete Custom Event
   * @throws FetchError<400, types.PublicApiErrorResponseDto> Bad Request
   * @throws FetchError<401, types.PublicApiErrorResponseDto> Unauthorized
   * @throws FetchError<403, types.PublicApiErrorResponseDto> Forbidden
   * @throws FetchError<404, types.PublicApiErrorResponseDto> Not Found
   * @throws FetchError<409, types.PublicApiErrorResponseDto> Conflict
   * @throws FetchError<429, types.DeleteCustomEventResponse429> Too Many Requests
   */
  deleteCustomEvent(body: types.DeleteCustomEventDto): Promise<FetchResponse<200, types.DeleteCustomEventResponse200>> {
    return this.core.fetch('/channel/custom-events', 'delete', body);
  }

  /**
   * Assigns a calling license to a team member, identified by phone number, enabling them to
   * make and receive calls.
   *
   * ### Before you call
   * - Your organization must have the Calling License addon, otherwise the request fails
   * with `400`.
   * - `phone` must exactly match the phone stored on the team member's profile.
   *
   * ### How it works
   * - Fails with `400` `Member not found` if no team member, or more than one, has that
   * phone.
   * - Fails with `400` `License limit full` when all your licenses are in use.
   * - Assigning to a member who already holds a license succeeds without using another
   * license.
   * - The response returns `success` and `licensesRemaining`.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Assign a calling license to a team member
   * @throws FetchError<400, types.PublicApiErrorResponseDto> Bad request. Can occur for three reasons: the org has no calling license addon, the
   * phone doesn't match any active team member, or the org has hit its license limit.
   * @throws FetchError<401, types.PublicApiErrorResponseDto> Unauthorized — the API key is valid but the org lacks the ASSIGN_CALL_LICENSE
   * permission.
   * @throws FetchError<403, types.InvokeCallLicenseResponse403> Forbidden — invalid/revoked API key, caller IP not on the key's allowlist, or the key
   * has browser access disabled.
   * @throws FetchError<429, types.InvokeCallLicenseResponse429> Rate limit exceeded — 60 requests/min, keyed per org+user.
   */
  invokeCallLicense(body: types.PublicCallLicensePhoneDto): Promise<FetchResponse<200, types.PublicCallLicenseInvokeResponseDto>> {
    return this.core.fetch('/whatsapp/call/license/invoke', 'post', body);
  }

  /**
   * Revokes a calling license from a team member, identified by phone number, disabling
   * their ability to make and receive calls and freeing the license for someone else.
   *
   * ### Before you call
   * - Your organization must have the Calling License addon, otherwise the request fails
   * with `400`.
   * - `phone` must exactly match the phone stored on the team member's profile.
   *
   * ### How it works
   * - Fails with `400` `Member not found` if no team member, or more than one, has that
   * phone.
   * - Fails with `404` if the member has never been assigned a license.
   * - The response returns `revoked` and `licenseCount`, the number of licenses still in
   * use.
   *
   * ### Rate limit
   * - 60 requests per minute.
   *
   * @summary Revoke a calling license from a team member
   * @throws FetchError<400, types.PublicApiErrorResponseDto> Bad request. Can occur for three reasons: the org has no calling license addon, the
   * phone doesn't match any active team member, or the member has no license to revoke.
   * @throws FetchError<401, types.PublicApiErrorResponseDto> Unauthorized — the API key is valid but the org lacks the REVOKE_CALL_LICENSE
   * permission.
   * @throws FetchError<403, types.RevokeCallLicenseResponse403> Forbidden — invalid/revoked API key, caller IP not on the key's allowlist, or the key
   * has browser access disabled.
   * @throws FetchError<429, types.RevokeCallLicenseResponse429> Rate limit exceeded — 60 requests/min, keyed per org+user.
   */
  revokeCallLicense(body: types.PublicCallLicensePhoneDto): Promise<FetchResponse<200, types.PublicCallLicenseRevokeResponseDto>> {
    return this.core.fetch('/whatsapp/call/license/revoke', 'post', body);
  }
}
