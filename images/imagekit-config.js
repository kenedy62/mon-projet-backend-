async function uploadToImageKit({ fileBuffer, fileName, mimetype = 'image/jpeg', folder = '/chermical-produits' }) {
    const privateKey = (process.env.IMAGEKIT_PRIVATE_KEY || '').trim();
    if (!privateKey) {
        throw new Error("IMAGEKIT_PRIVATE_KEY manquante dans l'environnement.");
    }

    const formData = new FormData();
    formData.append('file', fileBuffer.toString('base64'));
    formData.append('fileName', fileName);
    formData.append('folder', folder);

    const authHeader = 'Basic ' + Buffer.from(privateKey + ':').toString('base64');

    const uploadUrl = 'https://' + 'upload.imagekit.io/api/v1/files/upload';
    const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
            'Authorization': authHeader,
            'User-Agent': 'Mozilla/5.0 (compatible; NodeJS-Backend/1.0)',
            'Accept': 'application/json'
        },
        body: formData
    });

    const rawText = await response.text();
    let data = {};
    try {
        data = rawText ? JSON.parse(rawText) : {};
    } catch (e) {
        data = { rawText };
    }

    if (!response.ok) {
        throw new Error(`HTTP ${response.status} (KeyLen:${privateKey.length}) - ${data.message || rawText || 'Réponse vide'}`);
    }

    return data;
}

async function deleteFromImageKit(fileId) {
    if (!fileId) return;
    const privateKey = (process.env.IMAGEKIT_PRIVATE_KEY || '').trim();
    const authHeader = 'Basic ' + Buffer.from(privateKey + ':').toString('base64');

    const deleteUrl = 'https://' + `api.imagekit.io/v1/files/${fileId}`;
    await fetch(deleteUrl, {
        method: 'DELETE',
        headers: {
            'Authorization': authHeader,
            'User-Agent': 'Mozilla/5.0 (compatible; NodeJS-Backend/1.0)'
        }
    });
}

module.exports = { uploadToImageKit, deleteFromImageKit };
