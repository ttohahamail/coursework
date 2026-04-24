import multer from 'multer';
import ApiError from '../exceptions/api-error';
import { getCloudinary } from '../config/cloudinary';

export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Only image files are allowed'));
        }
        cb(null, true);
    },
});
 
export const uploadToCloudinary = async (
    buffer: Buffer,
    mimetype: string,
    folder = 'avatars'
): Promise<string> => {
    const cloud   = getCloudinary();
    const dataUri = `data:${mimetype};base64,${buffer.toString('base64')}`;
 
    const result = await cloud.uploader.upload(dataUri, {
        folder,
        transformation: [
            { width: 400, height: 400, crop: 'fill', gravity: 'face' },
            { quality: 'auto', fetch_format: 'auto' },
        ],
    });
 
    if (!result?.secure_url) throw ApiError.BadRequest('Upload failed');
    return result.secure_url;
};