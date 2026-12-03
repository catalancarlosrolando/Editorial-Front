export function createPlaybackEngine(feed, options = {}) {
  const textDuration = options.textDuration ?? 10000
  const imageDuration = options.imageDuration ?? 15000
  let timer = null

  function clear() {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  function start() {
    clear()
    const publication = feed.currentPublication
    if (!publication) return

    const attachments = Array.isArray(publication.attachments) ? publication.attachments : []
    const hasVideo = attachments.some((item) =>
      String(item?.mime_type ?? '').startsWith('video/')
      || /\.(mp4|mov|avi|webm)$/i.test(String(item?.path ?? ''))
    )

    if (!hasVideo) {
      const hasImage = attachments.some((item) =>
        String(item?.mime_type ?? '').startsWith('image/')
        || /\.(jpg|jpeg|png|gif|webp)$/i.test(String(item?.path ?? ''))
      )
      timer = setTimeout(() => advance(), hasImage ? imageDuration : textDuration)
    }
  }

  function advance() {
    clear()
    if (feed.advancePublication()) start()
  }

  function refresh() {
    start()
  }

  function stop() {
    clear()
  }

  return { start, advance, refresh, stop, clear }
}
