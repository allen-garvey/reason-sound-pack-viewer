import fs from 'fs';
import path from 'path';

import { API_CACHE_DIR, API_PATH } from './values.js';

export const createDirectory = path =>
    fs.promises.mkdir(path, { recursive: true });

export const getFileListSet = path =>
    fs.promises.readdir(path).then(files => Promise.resolve(new Set(files)));

// because coverPhoto returned from index is correct url
// but url returned from show route is outdated
const mergePack = (indexPack, showPack) => {
    return {
        ...showPack,
        coverPhoto: indexPack.coverPhoto,
    };
};

export const fetchPack = (cachedPacksSet, pack) => {
    const packId = pack.id;

    const cachedPackFilename = `${packId}.json`;
    const cachedPackPath = path.join(API_CACHE_DIR, cachedPackFilename);

    if (cachedPacksSet.has(cachedPackFilename)) {
        return fs.promises
            .readFile(cachedPackPath, 'utf-8')
            .then(contents => Promise.resolve(JSON.parse(contents)))
            .then(showPack => mergePack(pack, showPack));
    }

    return fetch(`${API_PATH}/${packId}`)
        .then(res => res.json())
        .then(json =>
            fs.promises
                .writeFile(cachedPackPath, JSON.stringify(json))
                .then(() => mergePack(pack, json))
        );
};
