import CustomFieldsResponseDto from './CustomFieldsResponseDto.js';
import TagsResponseDto from './TagsResponseDto.js';

const AssignCustomFieldsChatTagsToCustomerResponseDto = {
  "type": "object",
  "properties": {
    "tags": TagsResponseDto,
    "customFields": CustomFieldsResponseDto,
    "customerId": {
      "type": "string",
      "description": "Customer ID",
      "examples": [
        "customer_xxx"
      ]
    }
  },
  "required": [
    "tags",
    "customFields"
  ],
  "title": "AssignCustomFieldsChatTagsToCustomerResponseDto",
  "x-readme-ref-name": "AssignCustomFieldsChatTagsToCustomerResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default AssignCustomFieldsChatTagsToCustomerResponseDto
