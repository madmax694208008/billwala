import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

let cachedMenuData: any = null;
const DATA_FILE = path.join(process.cwd(), '.menu-cache.json');

function readSavedMenu() {
  if (cachedMenuData) return cachedMenuData;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      cachedMenuData = JSON.parse(raw);
      return cachedMenuData;
    }
  } catch (err) {
    console.warn('Could not read menu cache file', err);
  }
  return null;
}

function saveMenu(data: any) {
  cachedMenuData = data;
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist menu cache file to disk', err);
  }
}

// GET: Retrieve the latest synced menu
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tableId = searchParams.get('tableId') || '1';
  
  const saved = readSavedMenu();
  if (saved) {
    return NextResponse.json({
      ...saved,
      tableNumber: tableId
    });
  }

  return NextResponse.json({
    restaurantName: 'Billwala Cafe',
    restaurantTagline: 'Delicious Food • Order at Counter',
    tableNumber: tableId,
    categories: [
      { id: 'cat-1', name: 'Fast Food' },
      { id: 'cat-2', name: 'Momos' },
      { id: 'cat-3', name: 'Beverages' }
    ],
    items: [
      {
        id: 'item-1',
        name: 'Veg Cheese Burger',
        basePrice: 90,
        categoryId: 'cat-1',
        dietaryType: 'VEG',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
        shortCode: 'V01'
      },
      {
        id: 'item-2',
        name: 'Steamed Paneer Momos (8 Pcs)',
        basePrice: 120,
        categoryId: 'cat-2',
        dietaryType: 'VEG',
        imageUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400&q=80',
        shortCode: 'M01'
      },
      {
        id: 'item-3',
        name: 'Cold Coffee with Ice Cream',
        basePrice: 80,
        categoryId: 'cat-3',
        dietaryType: 'VEG',
        imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400&q=80',
        shortCode: 'C01'
      },
      {
        id: 'item-4',
        name: 'Special Masala Chai',
        basePrice: 25,
        categoryId: 'cat-3',
        dietaryType: 'VEG',
        imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&q=80',
        shortCode: 'T01'
      }
    ]
  });
}

// POST: 1-Tap Publish from Billwala Simple App
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { restaurantName, restaurantTagline, upiId, categories, items } = body;

    if (!items || !Array.isArray(items)) {
      return NextResponse.json({ error: 'Items array is required' }, { status: 400 });
    }

    const menuPayload = {
      restaurantName: restaurantName || 'Billwala Cafe',
      restaurantTagline: restaurantTagline || 'Order at Counter',
      upiId: upiId || '',
      categories: categories || [],
      items: items.map((it: any) => ({
        id: it.id || `item-${Math.random().toString(36).substr(2, 9)}`,
        name: it.name,
        basePrice: it.price || it.basePrice || 0,
        categoryId: it.categoryId || 'cat-general',
        dietaryType: it.dietaryType || 'VEG',
        imageUrl: it.imageUrl || it.image || '',
        shortCode: it.shortCode || it.code || ''
      })),
      updatedAt: new Date().toISOString()
    };

    saveMenu(menuPayload);

    return NextResponse.json({
      success: true,
      message: 'Menu published to cloud successfully!',
      itemCount: menuPayload.items.length,
      updatedAt: menuPayload.updatedAt
    });
  } catch (error) {
    console.error('Failed to sync menu:', error);
    return NextResponse.json({ error: 'Failed to sync menu' }, { status: 500 });
  }
}
