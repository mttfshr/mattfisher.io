import { typeIcons } from '@utils/iconRegistry.js'

export const TYPE_REGISTRY = {
  video: {
    label: 'Video',
    icon: typeIcons.video,
    requiredFields: ['vimeo_id', 'duration', 'thumbnail'],
    optionalFields: ['platform'],
    validate: (data) => {
      if (!data.vimeo_id || typeof data.vimeo_id !== 'string') {
        return 'Vimeo ID is required';
      }
      if (!data.duration || data.duration <= 0) {
        return 'Duration must be positive';
      }
      if (!data.thumbnail || !isValidUrl(data.thumbnail)) {
        return 'Valid thumbnail URL is required';
      }
      return null;
    }
  },

  image: {
    label: 'Image',
    icon: typeIcons.image,
    requiredFields: ['image_url', 'width', 'height', 'alt_text'],
    optionalFields: [],
    validate: (data) => {
      if (!data.image_url || !isValidUrl(data.image_url)) {
        return 'Valid image URL is required';
      }
      if (!data.width || data.width <= 0 || !data.height || data.height <= 0) {
        return 'Valid dimensions required';
      }
      if (!data.alt_text || data.alt_text.trim() === '') {
        return 'Alt text is required for accessibility';
      }
      return null;
    }
  },

  sound: {
    label: 'Sound Clip',
    icon: typeIcons.sound,
    requiredFields: ['audio_url', 'duration'],
    optionalFields: ['waveform_url'],
    validate: (data) => {
      if (!data.audio_url || !isValidUrl(data.audio_url)) {
        return 'Valid audio URL is required';
      }
      if (!data.duration || data.duration <= 0) {
        return 'Duration must be positive';
      }
      return null;
    }
  },

  interactive: {
    label: 'Interactive',
    icon: typeIcons.interactive,
    requiredFields: ['embed_url', 'thumbnail', 'interaction_type'],
    optionalFields: ['width', 'height'],
    validate: (data) => {
      if (!data.embed_url || !isValidUrl(data.embed_url)) {
        return 'Valid embed URL is required';
      }
      if (!data.embed_url.startsWith('https://')) {
        return 'Embed URL must be HTTPS for security';
      }
      if (!data.thumbnail || !isValidUrl(data.thumbnail)) {
        return 'Valid thumbnail URL is required';
      }
      const validTypes = ['p5.js', 'webgl', 'svg', 'canvas', 'iframe'];
      if (!validTypes.includes(data.interaction_type)) {
        return `Interaction type must be one of: ${validTypes.join(', ')}`;
      }
      return null;
    }
  },

  post: {
    label: 'Post',
    icon: typeIcons.post,
    requiredFields: ['content', 'publish_date'],
    optionalFields: ['excerpt'],
    validate: (data) => {
      if (!data.content || data.content.trim() === '') {
        return 'Content is required';
      }
      if (!data.publish_date || !isValidDate(data.publish_date)) {
        return 'Valid publish date (YYYY-MM-DD) is required';
      }
      return null;
    }
  },

  note: {
    label: 'Note',
    icon: typeIcons.note,
    requiredFields: ['content', 'publish_date'],
    optionalFields: ['excerpt'],
    validate: (data) => {
      if (!data.content || data.content.trim() === '') {
        return 'Content is required';
      }
      if (!data.publish_date || !isValidDate(data.publish_date)) {
        return 'Valid publish date (YYYY-MM-DD) is required';
      }
      return null;
    }
  }
};

function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidDate(str) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(str)) return false;

  const date = new Date(str);
  return !isNaN(date.getTime());
}
