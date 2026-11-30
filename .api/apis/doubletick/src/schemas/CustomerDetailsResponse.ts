const CustomerDetailsResponse = {
  "type": "object",
  "properties": {
    "customer": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "examples": [
            "customer_xxx"
          ]
        },
        "name": {
          "type": "string",
          "examples": [
            "customername1"
          ]
        },
        "phone": {
          "type": "string",
          "examples": [
            "+919999999999"
          ]
        },
        "tags": {
          "type": "array",
          "description": "Array of tags associated with the customer on the given channel. Only returned when wabaNumber or channelHandle is provided.",
          "items": {
            "type": "string"
          },
          "examples": [
            "tag1",
            "tag2"
          ]
        },
        "customFields": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "examples": [
                  ""
                ]
              },
              "name": {
                "type": "string"
              },
              "value": {
                "type": "string"
              },
              "type ": {
                "type": "string"
              },
              "systemKey": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "Set on a system-managed field, e.g. `language` on the Language field. Null on your own fields.",
                "examples": [
                  "language"
                ]
              },
              "valueSystemKey": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "For a list field, the code of the selected option of a system-managed field (`en`, `hi`, `ar`, ...). Null for options you added and for other field types.",
                "examples": [
                  "hi"
                ]
              }
            }
          }
        },
        "channelCustomFields": {
          "type": "array",
          "description": "Channel level custom fields, each with the channel it belongs to. Only the given channel is returned; without wabaNumber or channelHandle, every connected channel of that type is returned.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "value": {
                "type": "string"
              },
              "type": {
                "type": "string"
              },
              "parentCustomFieldId": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "wabaNumber": {
                "type": "string",
                "examples": [
                  "917838849957"
                ]
              },
              "channelHandle": {
                "type": "string",
                "description": "The Instagram account's username, for an Instagram channel field. WhatsApp fields carry wabaNumber instead.",
                "examples": [
                  "acme.store"
                ]
              }
            }
          }
        },
        "assignedToUser": {
          "type": "string"
        },
        "assignedUserNumber": {
          "type": "string"
        },
        "channelType": {
          "type": "string",
          "enum": [
            "WHATSAPP",
            "INSTAGRAM"
          ],
          "examples": [
            "INSTAGRAM"
          ],
          "description": "`WHATSAPP` `INSTAGRAM`"
        },
        "customerHandle": {
          "type": "string",
          "description": "The customer's Instagram username. Only for an Instagram customer.",
          "examples": [
            "jane.doe"
          ]
        }
      }
    }
  },
  "required": [
    "phone"
  ],
  "title": "customerDetailsResponse",
  "x-readme-ref-name": "customerDetailsResponse",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default CustomerDetailsResponse
