/* Video host abstraction.
   To switch providers later, change ONLY this file plus the videoHost/videoId
   fields in backend/data/courses.json — no route or frontend changes needed. */

function embedUrl(host, id) {
  if (!id) return null;
  switch ((host || 'youtube').toLowerCase()) {
    case 'youtube':
      // modestbranding + rel=0 keeps the player as clean as YouTube allows
      return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
    case 'vimeo':
      return `https://player.vimeo.com/video/${id}?title=0&byline=0&portrait=0`;
    case 'bunny':
      // id format: "LIBRARY_ID/VIDEO_GUID"
      return `https://iframe.mediadelivery.net/embed/${id}?autoplay=false`;
    case 'mux':
      return `https://stream.mux.com/${id}.m3u8`;
    default:
      return null;
  }
}

module.exports = { embedUrl };
