{
  "name"= "CartItem",
  "type"= "object",
  "properties"= {
    "user_email": {
      "type": "string",
      "description": "Email of the customer"
    },
    "painting_id": {
      "type": "string",
      "description": "ID of the painting"
    },
    "painting_title": {
      "type": "string"
    },
    "painting_image": {
      "type": "string"
    },
    "painting_price": {
      "type": "number"
    },
    "artist_name": {
      "type": "string"
    }
  },
  "required"= [
    "user_email",
    "painting_id",
    "painting_price"
  ]
}