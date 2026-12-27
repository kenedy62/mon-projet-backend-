async function uploadToImageKit({ fileBuffer, fileName, folder = '/chermical-produits' }) {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    if (!privateKey) {
        throw new Error("IMAGEKIT_PRIVATE_KEY manquante dans l'environnement.");
    }

    const formData = new FormData();
    formData.append('file', fileBuffer.toString('base64'));
    formData.append('fileName', fileName);
    formData.append('folder', folder);

    const authHeader = 'Basic ' + Buffer.from(privateKey + ':').toString('base64');

    const response = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
        method: 'POST',
        headers: {
            Authorization: authHeader
        },
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || `Erreur HTTP ImageKit ${response.status}`);
    }

    return data; // Contient data.url et data.fileId
}

async function deleteFromImageKit(fileId) {
    if (!fileId) return;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const authHeader = 'Basic ' + Buffer.from(privateKey + ':').toString('base64');

    await fetch(`https://imagekit.io{fileId}`, {
        method: 'DELETE',
        headers: {
            Authorization: authHeader
        }
    });
}

module.exports = { uploadToImageKit, deleteFromImageKit };
