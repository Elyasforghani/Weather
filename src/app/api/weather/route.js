import { NextResponse } from 'next/server';

const API_KEY = process.env.WEATHERAPI_KEY; // stored server-side only

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('q');

  if (!city) {
    return NextResponse.json({ error: { message: 'City is required' } }, { status: 400 });
  }

  if (!API_KEY) {
    return NextResponse.json(
      { error: { message: 'Weather API key is not configured' } },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=yes&days=7`
    );
    const data = await res.json();
    return NextResponse.json(data, { status: res.ok ? 200 : res.status });
  } catch {
    return NextResponse.json(
      { error: { message: 'Failed to fetch weather' } },
      { status: 500 }
    );
  }
}
