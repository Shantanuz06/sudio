const GetWalletBalanceForOrgReponseDto = {
  "type": "object",
  "properties": {
    "currencyCode": {
      "type": "string",
      "description": "Currency code",
      "examples": [
        "INR"
      ]
    },
    "balance": {
      "type": "number",
      "description": "The wallet balance",
      "examples": [
        "3000"
      ]
    }
  },
  "title": "GetWalletBalanceForOrgReponseDto",
  "x-readme-ref-name": "GetWalletBalanceForOrgReponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default GetWalletBalanceForOrgReponseDto
