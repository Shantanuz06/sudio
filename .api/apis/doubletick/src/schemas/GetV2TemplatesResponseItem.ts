import ComponentsDto from './ComponentsDto.js';

const GetV2TemplatesResponseItem = {
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "Template ID"
    },
    "name": {
      "type": "string",
      "description": "Template Name",
      "minLength": 1,
      "maxLength": 512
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
      "description": "Template Language\n\n`af` `sq` `ar` `az` `bn` `bg` `ca` `zh_CN` `zh_HK` `zh_TW` `hr` `cs` `da` `nl` `en` `en_GB` `en_US` `et` `fil` `fi` `fr` `ka` `de` `el` `gu` `ha` `he` `hi` `hu` `id` `ga` `it` `ja` `kn` `kk` `rw_RW` `ko` `ky_KG` `lo` `lv` `lt` `mk` `ms` `ml` `mr` `nb` `fa` `pl` `pt_BR` `pt_PT` `pa` `ro` `ru` `sr` `sk` `sl` `es` `es_AR` `es_ES` `es_MX` `sw` `sv` `ta` `te` `th` `tr` `uk` `ur` `uz`",
      "examples": [
        "en"
      ]
    },
    "category": {
      "type": "string",
      "enum": [
        "MARKETING",
        "UTILITY"
      ],
      "description": "Template Category\n\n`MARKETING` `UTILITY`",
      "examples": [
        "MARKETING"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "APPROVED",
        "REJECTED",
        "PENDING",
        "PAUSED"
      ],
      "description": "Template Status\n\n`APPROVED` `REJECTED` `PENDING` `PAUSED`",
      "examples": [
        "PAUSED"
      ]
    },
    "rejectedReason": {
      "type": "string",
      "description": "Template Rejected Reason",
      "examples": [
        "Template Rejected Reason"
      ]
    },
    "qualityScore": {
      "type": "string",
      "enum": [
        "High",
        "Medium",
        "Low",
        "Pending"
      ],
      "description": "Meta's quality rating for the template. Pending when Meta hasn't sent a score yet.\n\n`High` `Medium` `Low` `Pending`",
      "examples": [
        "High"
      ]
    },
    "createdBy": {
      "type": "string",
      "description": "Template Created By",
      "examples": [
        "Creater_Name"
      ]
    },
    "wabaPhoneNumber": {
      "type": "string",
      "description": "Waba Phone Number",
      "examples": [
        "14155238886"
      ]
    },
    "components": {
      "description": "Template Components",
      "type": "array",
      "items": ComponentsDto
    }
  },
  "required": [
    "id",
    "name",
    "language",
    "category",
    "components",
    "status",
    "rejectedReason",
    "qualityScore",
    "createdBy",
    "wabaPhoneNumber"
  ],
  "title": "GetV2TemplatesResponseItem",
  "x-readme-ref-name": "GetV2TemplatesResponseItem"
} as const;
export default GetV2TemplatesResponseItem
