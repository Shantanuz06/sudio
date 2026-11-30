import GetGroupResponse from './GetGroupResponse.js';
import GetGroupsPaginationParams from './GetGroupsPaginationParams.js';

const GetPaginatedGroupsResponseDto = {
  "type": "object",
  "properties": {
    "groups": {
      "description": "Array of groups",
      "type": "array",
      "items": GetGroupResponse
    },
    "paginationParams": GetGroupsPaginationParams
  },
  "title": "GetPaginatedGroupsResponseDto",
  "x-readme-ref-name": "GetPaginatedGroupsResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default GetPaginatedGroupsResponseDto
