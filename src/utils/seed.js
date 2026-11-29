import { collection, getDocs, writeBatch, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config.js';

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export async function seedDemoData() {
  // Check if data exists
  const productsSnap = await getDocs(collection(db, 'products'));
  if (productsSnap.size > 0) {
    return { message: 'Products already exist. Seed skipped to avoid overwriting data.' };
  }

  const batch = writeBatch(db);
  const now = serverTimestamp();

  const categories = [
    { id: 'cat_electronics', name: 'Electronics', description: 'Devices and accessories' },
    { id: 'cat_office', name: 'Office Supplies', description: 'Office essentials' },
    { id: 'cat_furniture', name: 'Furniture', description: 'Office and home furniture' },
    { id: 'cat_grocery', name: 'Grocery', description: 'Packaged goods' },
    { id: 'cat_fitness', name: 'Fitness', description: 'Fitness and wellness products' },
  ];
  categories.forEach((c) => batch.set(doc(db, 'categories', c.id), { ...c, createdAt: now, updatedAt: now }));

  const suppliers = [
    { id: 'sup_1', name: 'TechSource Inc.', email: 'sales@techsource.com', phone: '555-0101', address: 'San Jose, CA', contactPerson: 'Ava Chen' },
    { id: 'sup_2', name: 'OfficePro Distributors', email: 'orders@officepro.com', phone: '555-0102', address: 'Chicago, IL', contactPerson: 'Mark Patel' },
    { id: 'sup_3', name: 'UrbanFurnish', email: 'hello@urbanfurnish.com', phone: '555-0103', address: 'Austin, TX', contactPerson: 'Sara Lopez' },
    { id: 'sup_4', name: 'FreshMart Supply', email: 'supply@freshmart.com', phone: '555-0104', address: 'Seattle, WA', contactPerson: 'Noah Kim' },
    { id: 'sup_5', name: 'FitGear Wholesale', email: 'team@fitgear.com', phone: '555-0105', address: 'Denver, CO', contactPerson: 'Liam Brooks' },
  ];
  suppliers.forEach((s) => batch.set(doc(db, 'suppliers', s.id), { ...s, createdAt: now, updatedAt: now }));

  const warehouses = [
    { id: 'wh_north', name: 'North Warehouse', location: 'New York', capacity: 10000, status: 'active', connections: [{ to: 'wh_central', weight: 5 }, { to: 'wh_west', weight: 8 }] },
    { id: 'wh_central', name: 'Central Warehouse', location: 'Chicago', capacity: 15000, status: 'active', connections: [{ to: 'wh_north', weight: 5 }, { to: 'wh_south', weight: 7 }, { to: 'wh_west', weight: 6 }] },
    { id: 'wh_south', name: 'South Warehouse', location: 'Dallas', capacity: 12000, status: 'active', connections: [{ to: 'wh_central', weight: 7 }, { to: 'wh_west', weight: 8 }] },
    { id: 'wh_west', name: 'West Warehouse', location: 'San Francisco', capacity: 9000, status: 'active', connections: [{ to: 'wh_north', weight: 8 }, { to: 'wh_central', weight: 6 }, { to: 'wh_south', weight: 8 }] },
  ];
  warehouses.forEach((w) => batch.set(doc(db, 'warehouses', w.id), { ...w, createdAt: now, updatedAt: now }));

  const customers = Array.from({ length: 10 }, (_, i) => ({
    id: `cus_${i + 1}`,
    name: ['Alice Johnson','Bob Smith','Carol Davis','David Wilson','Emma Brown','Frank Miller','Grace Lee','Henry Clark','Ivy Martinez','Jack Taylor'][i],
    email: `customer${i + 1}@example.com`,
    phone: `555-10${20 + i}`,
    address: `${100 + i} Market St, City ${i + 1}`,
  }));
  customers.forEach((c) => batch.set(doc(db, 'customers', c.id), { ...c, createdAt: now, updatedAt: now }));

  const productDefs = [
    ['Wireless Mouse','ELE-MOU','cat_electronics','sup_1','wh_north',18,29.99,45,10],['Mechanical Keyboard','ELE-KEY','cat_electronics','sup_1','wh_north',55,89.99,30,8],
    ['USB-C Hub','ELE-HUB','cat_electronics','sup_1','wh_central',22,39.99,60,12],['27-inch Monitor','ELE-MON','cat_electronics','sup_1','wh_central',180,279.99,15,4],
    ['Webcam HD','ELE-CAM','cat_electronics','sup_1','wh_west',35,59.99,25,6],['Noise Cancelling Headset','ELE-HED','cat_electronics','sup_1','wh_west',70,129.99,20,5],
    ['Laptop Stand','OFF-STD','cat_office','sup_2','wh_north',20,34.99,40,10],['Desk Lamp','OFF-LMP','cat_office','sup_2','wh_central',15,24.99,35,8],
    ['A4 Paper Pack','OFF-PAP','cat_office','sup_2','wh_south',4,8.99,120,25],['Stapler Set','OFF-STP','cat_office','sup_2','wh_south',6,12.99,50,10],
    ['Notebook Bundle','OFF-NOT','cat_office','sup_2','wh_north',3,9.99,80,20],['Whiteboard Markers','OFF-MRK','cat_office','sup_2','wh_north',2,6.99,70,15],
    ['Office Chair','FUR-CHR','cat_furniture','sup_3','wh_central',120,199.99,12,3],['Standing Desk','FUR-DSK','cat_furniture','sup_3','wh_central',220,399.99,8,2],
    ['Filing Cabinet','FUR-CAB','cat_furniture','sup_3','wh_south',90,149.99,10,2],['Bookshelf','FUR-BKS','cat_furniture','sup_3','wh_west',60,109.99,14,3],
    ['Coffee Beans 1kg','GRO-COF','cat_grocery','sup_4','wh_south',8,14.99,55,15],['Organic Tea Box','GRO-TEA','cat_grocery','sup_4','wh_south',5,11.99,65,15],
    ['Protein Bars Pack','GRO-BAR','cat_grocery','sup_4','wh_north',10,18.99,40,10],['Sparkling Water Case','GRO-WAT','cat_grocery','sup_4','wh_west',7,13.99,75,20],
    ['Trail Mix Pack','GRO-MIX','cat_grocery','sup_4','wh_central',6,10.99,60,12],['Olive Oil 1L','GRO-OIL','cat_grocery','sup_4','wh_north',9,16.99,30,8],
    ['Yoga Mat','FIT-MAT','cat_fitness','sup_5','wh_west',12,24.99,35,8],['Resistance Bands','FIT-BND','cat_fitness','sup_5','wh_west',8,19.99,45,10],
    ['Dumbbell Set','FIT-DMB','cat_fitness','sup_5','wh_central',35,69.99,18,4],['Water Bottle','FIT-BTL','cat_fitness','sup_5','wh_north',5,12.99,90,20],
    ['Fitness Tracker','FIT-TRK','cat_fitness','sup_5','wh_north',45,79.99,22,5],['Jump Rope','FIT-JMP','cat_fitness','sup_5','wh_south',4,9.99,50,12],
    ['Foam Roller','FIT-ROL','cat_fitness','sup_5','wh_central',14,27.99,28,6],['Gym Bag','FIT-BAG','cat_fitness','sup_5','wh_west',18,34.99,25,6],
  ];

  const products = productDefs.map((p, i) => {
    const [name, sku, categoryId, supplierId, warehouseId, costPrice, sellingPrice, quantity, minimumStock] = p;
    const cat = categories.find((c) => c.id === categoryId);
    const sup = suppliers.find((s) => s.id === supplierId);
    const wh = warehouses.find((w) => w.id === warehouseId);
    return {
      id: `prod_${i + 1}`, name, sku, barcode: `BC${100000 + i}`, description: `${name} - quality product for business operations.`,
      categoryId, categoryName: cat?.name || '', supplierId, supplierName: sup?.name || '', warehouseId, warehouseName: wh?.name || '',
      costPrice, sellingPrice, quantity, minimumStock, unit: 'pcs', imageUrl: '', status: 'active',
    };
  });
  products.forEach((p) => batch.set(doc(db, 'products', p.id), { ...p, createdAt: now, updatedAt: now }));

  // Orders
  const statuses = ['Pending','Processing','Shipped','Delivered','Delivered','Pending','Cancelled'];
  const orders = Array.from({ length: 15 }, (_, i) => {
    const customer = customers[i % customers.length];
    const itemCount = randInt(1, 3);
    const items = [];
    for (let j = 0; j < itemCount; j++) {
      const p = products[randInt(0, products.length - 1)];
      const q = randInt(1, 4);
      items.push({ productId: p.id, name: p.name, sku: p.sku, quantity: q, price: p.sellingPrice });
    }
    const subtotal = items.reduce((s, it) => s + it.quantity * it.price, 0);
    const discount = i % 4 === 0 ? 10 : 0;
    const tax = (subtotal - discount) * 0.08;
    const total = subtotal - discount + tax;
    return {
      id: `ord_${i + 1}`, orderNumber: `ORD-100${i + 1}`, customerId: customer.id, customerName: customer.name,
      items, subtotal, discount, taxRate: 8, tax, total, status: statuses[i % statuses.length], paymentStatus: i % 3 === 0 ? 'Unpaid' : 'Paid', priority: 'Normal',
    };
  });
  orders.forEach((o) => batch.set(doc(db, 'orders', o.id), { ...o, createdAt: now, updatedAt: now }));

  // Transactions
  const txTypes = ['Stock In','Stock Out','Adjustment','Transfer In'];
  const transactions = Array.from({ length: 15 }, (_, i) => {
    const p = products[i % products.length];
    const prev = Number(p.quantity);
    const qty = randInt(1, 10);
    const type = txTypes[i % txTypes.length];
    const next = type === 'Stock Out' ? Math.max(0, prev - qty) : prev + qty;
    return {
      id: `tx_${i + 1}`, productId: p.id, productName: p.name, sku: p.sku, type, quantity: qty,
      previousQuantity: prev, newQuantity: next, reason: 'Seed data', userId: 'seed', userName: 'Seed Script',
    };
  });
  transactions.forEach((t) => batch.set(doc(db, 'transactions', t.id), { ...t, createdAt: now }));

  await batch.commit();
  return { message: `Seeded ${products.length} products, ${categories.length} categories, ${customers.length} customers, ${suppliers.length} suppliers, ${warehouses.length} warehouses, ${orders.length} orders, ${transactions.length} transactions.` };
}
