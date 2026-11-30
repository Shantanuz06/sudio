import CustomFieldsResponseDto from './CustomFieldsResponseDto.js';
import TagsResponseDto from './TagsResponseDto.js';

const RemoveTagsAndCustomFieldsFromCustomerResponseDto = {
  "type": "object",
  "properties": {
    "tags": TagsResponseDto,
    "customFields": CustomFieldsResponseDto
  },
  "required": [
    "tags",
    "customFields"
  ],
  "title": "RemoveTagsAndCustomFieldsFromCustomerResponseDto",
  "x-readme-ref-name": "RemoveTagsAndCustomFieldsFromCustomerResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default RemoveTagsAndCustomFieldsFromCustomerResponseDto
