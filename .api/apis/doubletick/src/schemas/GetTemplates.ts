const GetTemplates = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "status": {
            "type": "string",
            "description": "Template status",
            "enum": [
              "APPROVED",
              "REJECTED",
              "PENDING",
              "PAUSED",
              "ALL"
            ],
            "examples": [
              "PENDING"
            ]
          },
          "name": {
            "type": "string",
            "description": "Template name",
            "examples": [
              "test_template"
            ]
          },
          "language": {
            "type": "string",
            "description": "Template language",
            "enum": [
              "af",
              "sq",
              "ar",
              "az",
              "bn",
              "bg",
              "ca",
              "zh_CN",
              "zh_HK",
              "zh_TW",
              "hr",
              "cs",
              "da",
              "nl",
              "en",
              "en_GB",
              "en_US",
              "et",
              "fil",
              "fi",
              "fr",
              "ka",
              "de",
              "el",
              "gu",
              "ha",
              "he",
              "hi",
              "hu",
              "id",
              "ga",
              "it",
              "ja",
              "kn",
              "kk",
              "rw_RW",
              "ko",
              "ky_KG",
              "lo",
              "lv",
              "lt",
              "mk",
              "ms",
              "ml",
              "mr",
              "nb",
              "fa",
              "pl",
              "pt_BR",
              "pt_PT",
              "pa",
              "ro",
              "ru",
              "sr",
              "sk",
              "sl",
              "es",
              "es_AR",
              "es_ES",
              "es_MX",
              "sw",
              "sv",
              "ta",
              "te",
              "th",
              "tr",
              "uk",
              "ur",
              "uz"
            ],
            "examples": [
              "en"
            ]
          },
          "category": {
            "type": "string",
            "description": "Template category",
            "enum": [
              "MARKETING",
              "UTILITY"
            ],
            "examples": [
              "MARKETING"
            ]
          },
          "wabaPhoneNumbers": {
            "type": "string",
            "description": "Waba Phone Numbers",
            "examples": [
              "919999999999,918888888888"
            ]
          },
          "allWabaPhoneNumbers": {
            "type": "boolean",
            "description": "If set to true, returns templates for all Waba Phone Numbers",
            "examples": [
              true
            ]
          }
        }
      }
    ]
  },
  "response": {
    "201": {
      "type": "array",
      "items": "::convert::GetV2TemplatesResponseItem",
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
export default GetTemplates
