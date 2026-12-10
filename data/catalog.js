window.GF_CATALOG = {
  "version": 1,
  "products": [
    {
      "id": "GF-001",
      "name": "Vertical",
      "th": "ระแนงแนวตั้ง",
      "category": "Open",
      "rate": 1700,
      "active": true,
      "image": "",
      "limits": {
        "minW": 0.5,
        "maxW": 12,
        "minH": 0.5,
        "maxH": 4
      },
      "geometry": {
        "type": "recursive",
        "frame": 60,
        "layout": {
          "type": "split",
          "direction": "horizontal",
          "ratio": 0.75,
          "divider": 40,
          "children": [
            {
              "type": "zone",
              "pattern": "vertical",
              "params": {
                "slat": 50,
                "spacing": 40
              }
            },
            {
              "type": "zone",
              "pattern": "solid",
              "params": {}
            }
          ]
        }
      }
    },
    {
      "id": "GF-002",
      "name": "Horizontal",
      "th": "ระแนงแนวนอน",
      "category": "Open",
      "rate": 1700,
      "active": true,
      "image": "",
      "limits": {
        "minW": 0.5,
        "maxW": 12,
        "minH": 0.5,
        "maxH": 4
      },
      "geometry": {
        "type": "legacyHorizontal",
        "orientation": "vertical",
        "slat": 50,
        "spacing": 40,
        "frame": 60,
        "crossbars": 1,
        "panel": 0
      }
    },
    {
      "id": "GF-003",
      "name": "Privacy",
      "th": "แผงทึบ",
      "category": "Private",
      "rate": 1700,
      "active": true,
      "image": "",
      "limits": {
        "minW": 0.5,
        "maxW": 12,
        "minH": 0.5,
        "maxH": 4
      },
      "geometry": {
        "type": "solid",
        "orientation": "vertical",
        "slat": 50,
        "spacing": 40,
        "frame": 60,
        "crossbars": 1,
        "panel": 0
      }
    },
    {
      "id": "GF-004",
      "name": "New gate",
      "th": "ประตูรุ่นใหม่",
      "category": "Open",
      "rate": 2500,
      "active": true,
      "image": "",
      "limits": {
        "minW": 0.5,
        "maxW": 12,
        "minH": 0.5,
        "maxH": 4
      },
      "geometry": {
        "type": "recursive",
        "frame": 60,
        "layout": {
          "type": "split",
          "direction": "horizontal",
          "ratio": 0.75,
          "divider": 40,
          "children": [
            {
              "type": "zone",
              "pattern": "vertical",
              "params": {
                "slat": 50,
                "spacing": 40
              }
            },
            {
              "type": "zone",
              "pattern": "solid",
              "params": {}
            }
          ]
        }
      }
    }
  ],
  "colors": [
    {
      "id": 0,
      "name": "Black",
      "th": "ดำ",
      "hex": "#292d2d"
    },
    {
      "id": 1,
      "name": "Grey",
      "th": "เทา",
      "hex": "#79817e"
    },
    {
      "id": 2,
      "name": "White",
      "th": "ขาว",
      "hex": "#e9e7de"
    }
  ]
};
