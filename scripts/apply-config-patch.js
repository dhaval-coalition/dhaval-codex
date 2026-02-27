#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const configPath = process.argv[2] || 'config.json';
const patchPath = process.argv[3] || 'tokens/generated/config.settings.patch.json';

const readJson = filePath => JSON.parse(fs.readFileSync(path.resolve(filePath), 'utf8'));

const main = () => {
    const config = readJson(configPath);
    const patch = readJson(patchPath);

    if (!config.settings || typeof config.settings !== 'object') {
        throw new Error('config.json does not contain a settings object.');
    }

    const settingsPatch = patch.settings || {};
    const keys = Object.keys(settingsPatch);

    keys.forEach((key) => {
        config.settings[key] = settingsPatch[key];
    });

    fs.writeFileSync(path.resolve(configPath), `${JSON.stringify(config, null, 2)}\n`);
    console.log(`Applied ${keys.length} setting(s) to ${configPath}`);
};

main();
