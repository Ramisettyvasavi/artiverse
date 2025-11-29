{
  "name"="Painting",
  "type"= "object",
  "properties"= {
    "title": {
      "type": "string",
      "description": "Title of the painting"
    },
    "description": {
      "type": "string",
      "description": "Description of the artwork"
    },
    "price": {
      "type": "number",
      "description": "Price in dollars"
    },
    "image_url": {
      "type": "string",
      "description": "URL of the painting image"
    },
    "artist_email": {
      "type": "string",
      "description": "Email of the artist who created this"
    },
    "artist_name": {
      "type": "string",
      "description": "Name of the artist"
    },
    "category": {
      "type": "string",
      "enum": [
        "abstract",
        "landscape",
        "portrait",
        "modern",
        "classical",
        "digital",
        "sculpture",
        "photography"
      ],
      "description": "Category of artwork"
    },
    "medium": {
      "type": "string",
      "description": "Medium used (oil, acrylic, watercolor, etc.)"
    },
    "dimensions": {
      "type": "string",
      "description": "Size of the artwork"
    },
    "year": {
      "type": "number",
      "description": "Year created"
    },
    "status": {
      "type": "string",
      "enum": [
        "available",
        "sold",
        "reserved"
      ],
      "default": "available"
    },
    "featured": {
      "type": "boolean",
      "default": false
    }
  },
  "required"= [
    "title",
    "price",
    "image_url",
    "artist_email",
    "artist_name"
  ]
}