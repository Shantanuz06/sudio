import ChannelProfileDto from './ChannelProfileDto.js';

const UpdateChannelDetailsResponseDto = {
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "examples": [
        "SUCCESS"
      ]
    },
    "integrationId": {
      "type": "string",
      "examples": [
        "intg_0000000001"
      ]
    },
    "profile": ChannelProfileDto
  },
  "title": "UpdateChannelDetailsResponseDto",
  "x-readme-ref-name": "UpdateChannelDetailsResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default UpdateChannelDetailsResponseDto
