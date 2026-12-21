import errorService from '../services/error'
import { createStrapiMock } from '../__mocks__/strapi'

describe('error service', () => {
  const strapi = createStrapiMock({})
  const service = errorService({ strapi })

  it('returns a MeilisearchApiError payload with cause.link', async () => {
    const err = new Error('The provided API key is invalid.')
    err.name = 'MeilisearchApiError'
    err.stack = 'MeilisearchApiError: The provided API key is invalid.'
    err.cause = {
      link: 'https://docs.meilisearch.com/errors#invalid_api_key',
    }

    const res = await service.createError(err)

    expect(res).toEqual({
      error: {
        message: 'The provided API key is invalid.',
        link: { url: 'https://docs.meilisearch.com/errors#invalid_api_key' },
      },
    })
  })

  it('returns a MeilisearchApiError payload with default docs link when link is missing', async () => {
    const err = new Error('Something went wrong')
    err.name = 'MeilisearchApiError'
    err.stack = 'MeilisearchApiError: Something went wrong'

    const res = await service.createError(err)

    expect(res).toEqual({
      error: {
        message: 'Something went wrong',
        link: { url: 'https://www.meilisearch.com/docs' },
      },
    })
  })

  it('returns a host connection message for MeilisearchRequestError', async () => {
    const err = new Error('Request to http://localhost:7700/stats has failed')
    err.name = 'MeilisearchRequestError'
    err.stack = 'MeilisearchRequestError: Request failed'

    const res = await service.createError(err)

    expect(res).toEqual({
      error: {
        message:
          'Could not connect with Meilisearch, please check your host: http://localhost:7700',
      },
    })
  })

  it('returns a host connection message for MeilisearchRequestTimeOutError', async () => {
    const err = new Error('Request timed out')
    err.name = 'MeilisearchRequestTimeOutError'
    err.stack = 'MeilisearchRequestTimeOutError: Request timed out'

    const res = await service.createError(err)

    expect(res).toEqual({
      error: {
        message:
          'Could not connect with Meilisearch, please check your host: http://localhost:7700',
      },
    })
  })

  it('returns a fallback error message for generic errors even without a stack', async () => {
    const err = new Error('Unexpected failure')
    err.stack = undefined

    const res = await service.createError(err)

    expect(res).toEqual({
      error: {
        message: 'Unexpected failure',
      },
    })
  })

  it('keeps backwards compatibility with legacy MeiliSearchApiError and MeiliSearchCommunicationError', async () => {
    const apiErr = new Error('Bad credentials')
    apiErr.link = 'https://www.meilisearch.com/docs'
    apiErr.stack = 'MeiliSearchApiError: something bad'

    const commErr = new Error('Network error')
    commErr.type = 'MeiliSearchCommunicationError'

    expect(await service.createError(apiErr)).toEqual({
      error: {
        message: 'Bad credentials',
        link: { url: 'https://www.meilisearch.com/docs' },
      },
    })
    expect(await service.createError(commErr)).toEqual({
      error: {
        message:
          'Could not connect with Meilisearch, please check your host: http://localhost:7700',
      },
    })
  })
})
