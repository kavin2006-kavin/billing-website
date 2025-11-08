# Restaurant Billing Website

A complete restaurant billing system built with HTML, CSS, and JavaScript. Features menu management, cart functionality, billing, QR code payment, and sales reports.

## Features

- **Menu Display**: Browse menu items with images, prices, and descriptions
- **Cart Management**: Add items with quantity selection, edit quantities, and remove items
- **Billing System**: Automatic bill calculation with tax, print functionality
- **QR Code Payment**: Generate QR code with restaurant payment information
- **Menu Management**: CRUD operations for menu items (password protected)
- **Sales Reports**: Monthly sales reports with charts and statistics
- **Data Persistence**: All data stored in browser localStorage
- **Mobile Responsive**: Fully responsive design for mobile, tablet, and desktop

## Default Menu Items

The system comes pre-loaded with:
- Idly (₹30)
- Dosa (₹50)
- Poori (₹40)
- Vada (₹35)
- Coffee (₹25)
- Tea (₹20)

## Getting Started

1. Open `index.html` in a web browser
2. Browse the menu and add items to cart
3. Go to Cart page to view bill and make payment
4. Use "Manage Menu" to add/edit/delete menu items (password: `admin123`)
5. View sales reports in "Sales Report" page

## Pages

- **index.html**: Main menu page where customers browse and add items
- **cart.html**: Cart and billing page with payment options
- **manage-menu.html**: Menu management (password protected)
- **sales-report.html**: Monthly sales reports with charts

## Menu Management

- Default password: `admin123`
- Access the "Manage Menu" page
- Enter password to manage menu items
- Add, edit, or delete menu items
- Changes are saved automatically

## Payment

- Click "Pay Now" button to generate QR code
- QR code contains restaurant contact and payment information
- After payment confirmation, order is saved to sales history
- Use "Print Bill" to print a formatted bill

## Sales Reports

- Select month and year to view sales data
- View daily sales trends (line chart)
- See monthly summary statistics (bar chart)
- Check top selling items (pie chart)
- All data is calculated from completed orders

## Mobile Responsive

- Fully responsive design for all screen sizes
- Optimized for mobile phones, tablets, and desktops
- Touch-friendly buttons and interactions
- Responsive navigation menu
- Mobile-optimized forms and modals

## Technical Details

- **Storage**: Browser localStorage
- **Libraries**: 
  - Chart.js (for sales reports)
  - qrcode.js (for QR code generation)
- **No Backend Required**: All functionality works client-side
- **Responsive Design**: CSS Grid and Flexbox for responsive layouts
- **Image Loading**: Lazy loading for better performance

## Browser Compatibility

Works on all modern browsers that support:
- localStorage
- ES6 JavaScript features
- Canvas API (for QR codes)
- CSS Grid and Flexbox

## File Structure

```
Billing website/
├── index.html              # Main menu page
├── cart.html               # Cart and billing page
├── manage-menu.html        # Menu management page
├── sales-report.html       # Sales report page
├── css/
│   └── style.css          # All styles
├── js/
│   ├── storage.js         # localStorage utilities
│   ├── main.js            # Menu page functionality
│   ├── cart.js            # Cart and billing functionality
│   ├── menu-manager.js    # Menu management functionality
│   └── sales-report.js    # Sales report functionality
└── README.md              # This file
```

## Notes

- Data is stored locally in the browser
- Clearing browser data will reset all information
- For production use, consider implementing a backend database
- All images are loaded from external sources (Unsplash)
- Default menu items are automatically initialized on first load

