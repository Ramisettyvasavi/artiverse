{
  "name"="Order",
  "type"= "object",
  "properties"= {
    "user_email": {
      "type": "string",
      "description": "Customer email"
    },
    "user_name": {
      "type": "string"
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "painting_id": {
            "type": "string"
          },
          "painting_title": {
            "type": "string"
          },
          "painting_image": {
            "type": "string"
          },
          "price": {
            "type": "number"
          },
          "artist_name": {
            "type": "string"
          },
        }
    }  
} 
  }
}