export const MAX_RESUME_AVATAR_DATA_URL_LENGTH = 1_500_000;
export const RESUME_AVATAR_REQUIREMENT =
  'personal_info.avatar must be empty or an embedded PNG/JPEG/WebP/GIF data URL';

const EMBEDDED_RASTER_AVATAR_PATTERN =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z\d+/]+={0,2}$/i;

export function isValidResumeAvatar(value: unknown): value is string {
  if (value === '') return true;
  return (
    typeof value === 'string'
    && value.length <= MAX_RESUME_AVATAR_DATA_URL_LENGTH
    && EMBEDDED_RASTER_AVATAR_PATTERN.test(value)
  );
}
