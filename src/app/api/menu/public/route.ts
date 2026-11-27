import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), '.menu-cache.json');

function getFallbackMenu(tableId: string) {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const data = JSON.parse(raw);
      return {
        ...data,
        tableNumber: tableId
      };
    }
  } catch (err) {
    console.warn('Could not read fallback menu cache:', err);
  }

  return {
    restaurantName: 'Billwala Cafe',
    restaurantTagline: 'Delicious Food • Order at Counter',
    tableNumber: tableId,
    categories: [
      { id: 'cat-fastfood', name: 'Burgers & Sandwiches' },
      { id: 'cat-momos', name: 'Momos & Starters' },
      { id: 'cat-beverages', name: 'Chai & Cold Drinks' }
    ],
    items: [
      {
        id: 'item-1',
        name: 'Veg Cheese Burger',
        basePrice: 90,
        categoryId: 'cat-fastfood',
        dietaryType: 'VEG',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
        shortCode: 'V01'
      },
      {
        id: 'item-2',
        name: 'Steamed Paneer Momos (8 Pcs)',
        basePrice: 120,
        categoryId: 'cat-momos',
        dietaryType: 'VEG',
        imageUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400&q=80',
        shortCode: 'M01'
      },
      {
        id: 'item-3',
        name: 'Cold Coffee with Ice Cream',
        basePrice: 80,
        categoryId: 'cat-beverages',
        dietaryType: 'VEG',
        imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400&q=80',
        shortCode: 'C01'
      },
      {
        id: 'item-4',
        name: 'Special Masala Chai',
        basePrice: 25,
        categoryId: 'cat-beverages',
        dietaryType: 'VEG',
        imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&q=80',
        shortCode: 'T01'
      }
    ]
  };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tableId = searchParams.get('tableId') || '1';
    const menu = getFallbackMenu(tableId);
    return NextResponse.json(menu, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch public menu:', error);
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}
