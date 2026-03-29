import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const CAT_RULES = `Categorisation:
- Fuel, petrol, Uber, trains, parking, car wash, motorway, DVLA vehicle tax → Travel & Transportation
- Greggs, McDonald's, KFC, Nando's, restaurants, cafes, Just Eat, Deliveroo, pizza, takeaway → Meals & Eating Out
- Primark, ASOS, Next, Elite Clothing, fashion, clothing shops → Shopping & Clothing
- Tesco, Sainsbury's, Asda, Lidl, Aldi, Waitrose, M&S food, supermarkets → Groceries & Supermarkets
- EE, phone bills, council tax, utilities, energy, broadband → Utilities & Bills
- Cinema, gym, sports, leisure, Planet Ice, Snozone, entertainment → Entertainment & Leisure
- Pharmacy, health, medical, dentist → Health & Wellbeing
- Capital on Tap, bank charges, interest, loan repayments, financial transfers → Financial & Bank
- Incoming payments, credits, salary, rent received, BACS in → Income / Credit
- Maintenance, contractors, S J Maintenance, plumbing, property repairs → Property & Maintenance
- Business events, Sourced Network, Wix, business tools, business subscriptions → Business Expenses
- Anything else → Other`;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY is not configured' }, { status: 500 });
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  try {
    const { text, isFirst, bank, isImage, imageBase64, imageType } = await req.json();

    const meta = isFirst ? `"bank":"Bank name","period":"Date range","account_number":"Last 4 digits or Unknown",` : '';
    
    let content: any[] = [];
    
    if (isImage && imageBase64) {
      content = [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: imageType,
            data: imageBase64,
          },
        },
        {
          type: 'text',
          text: `Extract all transactions. Return ONLY JSON: {"bank":"","period":"","account_number":"","transactions":[{"date":"DD/MM/YYYY","description":"","type":"Debit or Credit","amount":0,"balance":0,"category":"","notes":""}]} ${CAT_RULES}`,
        },
      ];
    } else {
      const prompt = `Extract ALL bank transactions from this text. Return ONLY valid JSON, no markdown.

{${meta}"transactions":[{"date":"DD/MM/YYYY","description":"merchant name","type":"Debit or Credit","amount":0.00,"balance":0.00,"category":"category name","notes":""}]}

${CAT_RULES}

- Debit = money out, Credit = money in
- Amount always positive
- Extract every transaction, skip none
- No transactions found? Return {"transactions":[]}
- Bank context: ${bank || 'Unknown'}

Text:
${text}`;
      content = [{ type: 'text', text: prompt }];
    }

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8000,
      messages: [{ role: 'user', content }],
    });

    const raw = message.content.filter(c => c.type === 'text').map(c => (c as any).text || '').join('');
    const clean = raw.replace(/```json|```/g, '').trim();
    const m = clean.match(/\{[\s\S]*\}/);
    
    if (!m) return NextResponse.json({ transactions: [] });
    
    try {
      const data = JSON.parse(m[0]);
      return NextResponse.json(data);
    } catch (e) {
      console.error('JSON Parse Error:', raw);
      return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
    }
  } catch (err: any) {
    console.error('API Error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
