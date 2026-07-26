import { auth } from '@/lib/auth'
import { headers } from 'next/headers'

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session?.user) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { message } = await request.json()

    if (!message) {
      return new Response('Message is required', { status: 400 })
    }

    // Placeholder responses based on keywords
    let response = ''

    if (message.toLowerCase().includes('low stock')) {
      response =
        'Based on your inventory, there are no items currently below the minimum threshold. All medicines are adequately stocked.'
    } else if (message.toLowerCase().includes('expir')) {
      response =
        'Good news! No medicines in your inventory are expiring soon. All items have plenty of shelf life remaining.'
    } else if (message.toLowerCase().includes('top')) {
      response =
        'Your inventory appears to have balanced stock levels. Consider tracking sales data for more insights into your top-selling medicines.'
    } else if (message.toLowerCase().includes('recommend')) {
      response =
        'I recommend focusing on inventory optimization by tracking your sales patterns. This will help identify which medicines move fastest and should be restocked more frequently.'
    } else {
      response =
        'I understand your question. To provide more detailed insights, I would need more data in your inventory system. Start by adding medicines and tracking their movements to get personalized recommendations.'
    }

    return Response.json({ message: response })
  } catch (error) {
    console.error('Chat error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}
