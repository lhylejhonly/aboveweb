export const sampleShippingOrder = {
  orderId: 123456,
  orderRefNumber: 'ABV-20250107-042',
  orderDate: '2025-01-07T08:30:00.000Z',
  paymentType: 'COD',

  sender: {
    name: 'ABOVEAPPRL',
    address: 'Cebu Pickup Address, Cebu City, Cebu',
    phone: '032-123-4567',
  },

  receiver: {
    name: 'Juan Dela Cruz',
    address: 'Block 12 Lot 4, Barangay Banawa, Cebu City',
    barangay: 'Banawa',
    city: 'Cebu City',
    province: 'Cebu',
    zipCode: '6000',
    phone: '0917-123-4567',
  },

  items: [
    {
      id: 'i1',
      productName: 'T-Shirt',
      variant: 'Cotton',
      size: 'L',
      qty: 2,
      weightKg: 0.25,
      declaredValue: 350,
    },
    {
      id: 'i2',
      productName: 'Shoes',
      variant: 'Running',
      size: '42',
      qty: 1,
      weightKg: 0.85,
      declaredValue: 1500,
    },
  ],

  subtotal: 1850,
  shippingFee: 120,
  codAmount: 1970,

  notes: 'Leave at front desk if nobody answers.' ,
  statusUrl: '/order-status/ABOVEAPPRL-TEST',
};

