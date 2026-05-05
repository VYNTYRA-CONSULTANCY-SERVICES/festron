import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { eventId, eventTitle, eventPrice } = await req.json();

    if (!eventId || !eventTitle || eventPrice === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;

    if (!key_id || !key_secret) {
        return NextResponse.json({ error: 'Razorpay keys not configured' }, { status: 500 });
    }

    // Use native fetch to avoid Razorpay SDK/Next.js 15 compatibility issues
    const options = {
        amount: Math.round(eventPrice * 100),
        currency: "INR",
        receipt: "rcpt_" + Math.random().toString(36).substring(2, 10),
    };

    const authHeader = 'Basic ' + Buffer.from(key_id + ':' + key_secret).toString('base64');

    const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': authHeader
        },
        body: JSON.stringify(options)
    });

    const order = await response.json();

    if (!response.ok) {
        throw new Error(order.error?.description || 'Failed to create Razorpay order');
    }

    return NextResponse.json({ 
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: key_id
    });
  } catch (err: any) {
    console.error('Error creating Razorpay order:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
