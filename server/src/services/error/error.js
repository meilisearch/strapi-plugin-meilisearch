export default ({ strapi }) => {
  const store = strapi.plugin('meilisearch').service('store')
  return {
    /**
     * Format a Meilisearch or generic error into a plugin error payload.
     *
     * @param  {Error & { cause?: { link?: string }, link?: string, type?: string }} e - Thrown error.
     *
     * @returns {Promise<{ error: { message: string, link?: { url: string } } }>} Formatted error response.
     */
    async createError(e) {
      strapi.log.error(`meilisearch: ${e.message}`)
      const prefix = e.stack?.split(':')[0]

      // Support both meilisearch@0.64.2 error names/cause.link and legacy v0.48 properties.
      const isApiError =
        e.name === 'MeilisearchApiError' ||
        e.name === 'MeiliSearchApiError' ||
        prefix === 'MeilisearchApiError' ||
        prefix === 'MeiliSearchApiError'
      const isCommunicationError =
        e.name === 'MeilisearchRequestError' ||
        e.name === 'MeilisearchRequestTimeOutError' ||
        prefix === 'MeilisearchRequestError' ||
        prefix === 'MeilisearchRequestTimeOutError' ||
        e.type === 'MeiliSearchCommunicationError'

      if (isApiError) {
        const link = e.cause?.link || e.link
        return {
          error: {
            message: e.message,
            link: link
              ? { url: link }
              : { url: 'https://www.meilisearch.com/docs' },
          },
        }
      } else if (isCommunicationError) {
        const { host } = await store.getCredentials()
        return {
          error: {
            message: `Could not connect with Meilisearch, please check your host: ${host}`,
          },
        }
      } else {
        const message = e.message
        return {
          error: {
            message: message,
          },
        }
      }
    },
  }
}
