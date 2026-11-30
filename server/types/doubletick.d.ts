declare module '@api/doubletick' {
  export interface DoubleTickConfig {
    timeout?: number
  }

  export interface FetchResponse<Status extends number, Data> {
    data: Data
    status: Status
    headers: Record<string, string>
  }

  export interface UploadMediaBodyParam {
    file: string
  }

  export interface UploadMediaResponseDto {
    mediaUrl: string
    expiresIn: number
  }

  export interface TemplateHeader {
    type: string
    mediaUrl?: string
    filename?: string
    placeholder?: string
  }

  export interface TemplateData {
    header?: TemplateHeader
    body?: { placeholders?: string[] }
    buttons?: unknown[]
    cards?: unknown[]
  }

  export interface TemplateContent {
    templateName: string
    language: string
    templateData: TemplateData
  }

  export interface TemplateMessage {
    from?: string
    to?: string
    groupId?: string
    customerId?: string
    messageId?: string
    content: TemplateContent
  }

  export interface SendWhatsappTemplateMessagesDto {
    messages: TemplateMessage[]
  }

  export interface TemplateMessageResult {
    status?: string
    messageId?: string
    errorMessage?: string
    recipient?: string
  }

  export interface SDK {
    auth(...values: (string | number)[]): this
    server(url: string, variables?: Record<string, string>): void
    config(config: DoubleTickConfig): void
    uploadMedia(body?: UploadMediaBodyParam): Promise<FetchResponse<201, UploadMediaResponseDto>>
    outgoingMessagesWhatsappTemplate(
      body: SendWhatsappTemplateMessagesDto,
    ): Promise<FetchResponse<number, unknown>>
  }

  const sdk: SDK
  export default sdk
}
