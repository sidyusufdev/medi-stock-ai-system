import { expect, test } from '@playwright/test'

test('inventory chat API rejects requests without an authenticated session', async ({ request }) => {
  const response = await request.post('/api/chat', {
    data: { message: 'What medicines are running low?' },
  })

  expect(response.status()).toBe(401)
  await expect(response.text()).resolves.toBe('Unauthorized')
})
