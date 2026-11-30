import CreateTemplateComponentDto from './CreateTemplateComponentDto.js';

const CreateTemplateViaPublicApiDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Template Name",
      "minLength": 1,
      "maxLength": 512,
      "examples": [
        "public_api_template"
      ]
    },
    "language": {
      "type": "string",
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
      "description": "Template Language",
      "examples": [
        "en"
      ]
    },
    "components": CreateTemplateComponentDto,
    "category": {
      "type": "string",
      "enum": [
        "MARKETING",
        "UTILITY"
      ],
      "description": "Template Category",
      "examples": [
        "MARKETING"
      ]
    },
    "wabaNumbers": {
      "type": "array",
      "items": {
        "type": "string",
        "description": "The phone number from which the message is sent, with the country code",
        "minLength": 10,
        "maxLength": 15,
        "format": "phone",
        "examples": [
          "+919999999999"
        ]
      }
    },
    "allowCategoryUpdate": {
      "type": "boolean",
      "default": true,
      "description": "Set to true to allow Meta to automatically assign a category. If omitted, the template may be rejected due to miscategorization.",
      "examples": [
        true
      ]
    }
  },
  "required": [
    "name",
    "language",
    "components",
    "category"
  ],
  "title": "CreateTemplateViaPublicAPIDto",
  "x-readme-ref-name": "CreateTemplateViaPublicAPIDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default CreateTemplateViaPublicApiDto
