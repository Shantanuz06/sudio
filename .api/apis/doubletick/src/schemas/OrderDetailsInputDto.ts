import OrderDetailsInputItemDto from './OrderDetailsInputItemDto.js';

const OrderDetailsInputDto = {
  "type": "object",
  "properties": {
    "configurationName": {
      "type": "string",
      "description": "Payment configuration name on the WABA. Required for the gateway path. For a upi_vpa config, the backend auto-generates the upi_intent_link from the config when no upiIntentLink is supplied. Omit only when passing upiIntentLink / paymentLink directly.",
      "examples": [
        "doubletick_payments_test"
      ]
    },
    "upiIntentLink": {
      "type": "string",
      "description": "Optional UPI intent link (upi://pay?…). Sent as payment_settings type \"upi_intent_link\".",
      "examples": [
        "upi://pay?pa=merchant@bank&pn=Merchant&mc=5411&tr=TEST123&purpose=00"
      ]
    },
    "paymentLink": {
      "type": "string",
      "description": "Optional hosted checkout URL (https://…). Sent as payment_settings type \"payment_link\"; takes precedence over upiIntentLink. Domain must be Meta-enabled.",
      "examples": [
        "https://checkout.example.com/pay/abc123"
      ]
    },
    "referenceId": {
      "type": "string",
      "maxLength": 35,
      "description": "Unique order reference (max 35 chars); generated if omitted.",
      "examples": [
        "pay_abc123xyz"
      ]
    },
    "provider": {
      "type": "string",
      "description": "Payment provider. Gateway types (razorpay/payu/zaakpay/billdesk) are emitted as the Meta payment_gateway type. Use upi_vpa for a dynamic-VPA config — the backend resolves it to a upi_intent_link and no gateway type is sent to Meta.",
      "enum": [
        "razorpay",
        "payu",
        "zaakpay",
        "billdesk",
        "upi_vpa"
      ],
      "examples": [
        "razorpay"
      ]
    },
    "currency": {
      "type": "string",
      "minLength": 3,
      "maxLength": 3,
      "description": "ISO 4217 code (Meta India payments support INR).",
      "examples": [
        "INR"
      ]
    },
    "type": {
      "type": "string",
      "enum": [
        "digital-goods",
        "physical-goods"
      ],
      "examples": [
        "digital-goods"
      ]
    },
    "items": {
      "type": "array",
      "minItems": 1,
      "items": OrderDetailsInputItemDto
    },
    "tax": {
      "type": "number",
      "minimum": 0,
      "examples": [
        0
      ]
    },
    "taxDescription": {
      "type": "string",
      "examples": [
        "GST"
      ]
    },
    "discount": {
      "type": "number",
      "minimum": 0,
      "examples": [
        1
      ]
    },
    "shipping": {
      "type": "number",
      "minimum": 0,
      "examples": [
        0
      ]
    },
    "catalogId": {
      "type": "string",
      "examples": [
        "123456789"
      ]
    }
  },
  "required": [
    "items"
  ],
  "title": "OrderDetailsInputDto",
  "x-readme-ref-name": "OrderDetailsInputDto"
} as const;
export default OrderDetailsInputDto
