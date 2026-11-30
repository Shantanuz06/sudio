import ListedChannelDto from './ListedChannelDto.js';

const ListChannelDetailsResponseDto = {
  "type": "object",
  "properties": {
    "count": {
      "type": "number",
      "description": "Number of channels returned in `channels`. Present only when listing all assigned channels — it is omitted when filtering by `wabaNumber`.",
      "examples": [
        3
      ]
    },
    "channels": {
      "type": "array",
      "items": ListedChannelDto
    }
  },
  "title": "ListChannelDetailsResponseDto",
  "x-readme-ref-name": "ListChannelDetailsResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default ListChannelDetailsResponseDto
