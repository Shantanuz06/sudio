const GetChatList = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "limit": {
            "type": "number",
            "minimum": 1,
            "maximum": 100,
            "examples": [
              10
            ],
            "description": "Number of chats to return. Min 1, max 100. Defaults to 10."
          },
          "status": {
            "type": "string",
            "enum": [
              "all",
              "unread",
              "unresolved",
              "done",
              "waiting_for_response",
              "open",
              "open_cart"
            ],
            "examples": [
              "unresolved"
            ],
            "description": "Filter chats by status."
          },
          "tags": {
            "type": "string",
            "examples": [
              "vip,lead"
            ],
            "description": "Comma-separated tag names to filter chats."
          },
          "assignedUserPhone": {
            "type": "string",
            "examples": [
              "+919999999999"
            ],
            "description": "Phone number of the assigned agent (with or without leading +). Use the literal string 'null' to fetch unassigned chats."
          },
          "wabaNumbers": {
            "type": "string",
            "examples": [
              "11234567890,19876543210"
            ],
            "description": "Comma-separated WhatsApp WABA phone numbers to filter chats. Only applies to WhatsApp chats. Use instagramHandles to filter Instagram chats."
          },
          "instagramHandles": {
            "type": "string",
            "examples": [
              "myaccount,otheraccount"
            ],
            "description": "Comma-separated Instagram account handles to filter chats. Accepts handles with or without leading @. Only applies to Instagram chats. Use wabaNumbers to filter WhatsApp chats."
          },
          "nextChatId": {
            "type": "string",
            "description": "Pagination cursor. Pass the value of paginationOptions.nextChatId from the previous response."
          },
          "nextChatTimestamp": {
            "type": "number",
            "examples": [
              1711929600000
            ],
            "description": "Pagination cursor. Pass the value of paginationOptions.nextChatTimestamp from the previous response (epoch milliseconds)."
          }
        }
      }
    ]
  },
  "response": {
    "200": {
      "type": "object",
      "properties": {
        "chats": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "chatType": {
                "type": "string",
                "description": "Type of chat. INDIVIDUAL for 1:1 customer chats (WhatsApp and Instagram), WA_GROUP for WhatsApp groups.",
                "examples": [
                  "INDIVIDUAL"
                ]
              },
              "name": {
                "type": "string",
                "examples": [
                  "John Doe"
                ]
              },
              "phoneNumber": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "Customer phone number (digits only, no leading +). Present for WhatsApp INDIVIDUAL chats. Null for Instagram chats.",
                "examples": [
                  "919876543210"
                ]
              },
              "imageUrl": {
                "type": [
                  "string",
                  "null"
                ],
                "examples": [
                  "https://example.com/profile.jpg"
                ]
              },
              "unreadCount": {
                "type": "number",
                "examples": [
                  3
                ]
              },
              "isDone": {
                "type": "boolean",
                "examples": [
                  false
                ]
              },
              "optIn": {
                "type": "boolean",
                "description": "Whether the customer has opted in to receive messages. Always false for Instagram chats.",
                "examples": [
                  true
                ]
              },
              "chatUpdatedTime": {
                "type": "number",
                "description": "Epoch milliseconds of the last chat update.",
                "examples": [
                  1711929600000
                ]
              },
              "lastMessageTime": {
                "type": "number",
                "description": "Epoch milliseconds of the last message in the chat.",
                "examples": [
                  1711929600000
                ]
              },
              "wabaNumber": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "Channel identifier. For WhatsApp: the WABA phone number (digits only, no leading +). For Instagram: the account handle without the @ prefix (e.g. myaccount).",
                "examples": [
                  "11234567890"
                ]
              },
              "wabaPhoneName": {
                "type": [
                  "string",
                  "null"
                ],
                "examples": [
                  "Support Line"
                ]
              },
              "wabaDisplayName": {
                "type": [
                  "string",
                  "null"
                ],
                "examples": [
                  "Acme Support"
                ]
              },
              "assignedUserName": {
                "type": [
                  "string",
                  "null"
                ],
                "examples": [
                  "Jane Smith"
                ]
              },
              "assignedUserNumber": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "Phone number of the assigned agent (digits only, no leading +). Null if unassigned.",
                "examples": [
                  "919999999999"
                ]
              },
              "tagNames": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "examples": [
                  "vip",
                  "lead"
                ]
              },
              "customFields": {
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "name": {
                      "type": "string",
                      "examples": [
                        "Country"
                      ]
                    },
                    "type": {
                      "type": "string",
                      "examples": [
                        "single_select"
                      ]
                    },
                    "value": {
                      "type": [
                        "string",
                        "null"
                      ],
                      "examples": [
                        "India"
                      ]
                    },
                    "values": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "additionalProperties": true
                      },
                      "description": "Present for multi_select type fields."
                    }
                  }
                }
              },
              "lastMessage": {
                "type": "object",
                "description": "Last message in the chat. Internal IDs are stripped from this object.",
                "additionalProperties": true
              },
              "isSlaActive": {
                "type": "boolean",
                "examples": [
                  false
                ]
              },
              "slaDueDate": {
                "type": [
                  "string",
                  "null"
                ],
                "format": "date-time"
              },
              "slaBreachLevel": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "eligibleMessageTypes": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "examples": [
                  "ANY"
                ]
              },
              "isReminderTriggered": {
                "type": "boolean",
                "examples": [
                  false
                ]
              },
              "providerType": {
                "type": [
                  "string",
                  "null"
                ],
                "enum": [
                  "INSTAGRAM",
                  "GENERIC_CHANNEL",
                  null
                ],
                "description": "Channel provider type. Null for WhatsApp chats. INSTAGRAM for Instagram DMs.\n\n`INSTAGRAM` `GENERIC_CHANNEL` `null`"
              }
            }
          }
        },
        "paginationOptions": {
          "type": "object",
          "properties": {
            "hasMoreChats": {
              "type": "boolean",
              "examples": [
                true
              ]
            },
            "nextChatId": {
              "type": [
                "string",
                "null"
              ],
              "description": "Pass as the nextChatId query param to fetch the next page. Null when there are no more chats."
            },
            "nextChatTimestamp": {
              "type": [
                "number",
                "null"
              ],
              "description": "Pass as the nextChatTimestamp query param to fetch the next page (epoch milliseconds)."
            }
          }
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "400": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            400
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Bad Request"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Error Text"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "401": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            401
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Unauthorized"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default GetChatList
