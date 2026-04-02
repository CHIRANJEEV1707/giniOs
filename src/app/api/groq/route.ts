
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { query, systemPrompt, stream } = await req.json();

        if (!query || !systemPrompt) {
            return NextResponse.json({ error: 'Query and systemPrompt are required' }, { status: 400 });
        }

        // IMPORTANT: The Groq API key must be set as a server-side environment variable.
        // Create a .env.local file in the project root and add: GROQ_API_KEY=gsk_...
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            const errorMessage = "GROQ_API_KEY is not set in environment variables. Please ensure you have a .env.local file in the project root with 'GROQ_API_KEY=gsk_...' and that you have completely restarted the Next.js development server.";
            console.error(errorMessage);
            return NextResponse.json({ error: errorMessage }, { status: 500 });
        }

        const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'llama-3.1-8b-instant',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: query }
                ],
                stream: stream ?? false
            })
        });

        if (!groqResponse.ok) {
            const errorText = await groqResponse.text();
            console.error("Groq API Error:", groqResponse.status, errorText);
            return NextResponse.json({ error: `Groq API Error: ${errorText}` }, { status: groqResponse.status });
        }

        if (stream && groqResponse.body) {
            return new Response(groqResponse.body, {
                headers: {
                    'Content-Type': 'text/event-stream',
                },
            });
        } else {
            const data = await groqResponse.json();
            const content = data?.choices?.[0]?.message?.content;
            return NextResponse.json({ content });
        }

    } catch (error) {
        console.error('API route error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
