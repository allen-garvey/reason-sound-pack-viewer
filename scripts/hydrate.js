import fs from 'fs';
import path from 'path';
import { normalizeApiJson } from './normalize-api-json.js';
import { API_PATH, API_CACHE_DIR } from './values.js';
import { getFileListSet, createDirectory, fetchPack } from './cache.js';

const OUTPUT_DIR = path.join(import.meta.dirname, '..', 'public');

Promise.all([fetch(`${API_PATH}/`), createDirectory(API_CACHE_DIR)])
    .then(([res]) => Promise.all([res.json(), getFileListSet(API_CACHE_DIR)]))
    .then(([packs, cachedPacksSet]) => {
        const packsPromises = Promise.all(
            packs.map(pack => fetchPack(cachedPacksSet, pack))
        );
        return Promise.all([packsPromises]);
    })
    .then(([packs]) => {
        return fs.promises.writeFile(
            path.join(OUTPUT_DIR, 'packs.json'),
            JSON.stringify(normalizeApiJson(packs))
        );
    })
    .then(() => {
        console.log('Hydration complete.');
    });
