#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const normalizedPath = process.argv[2] || 'tokens/generated/tokens.normalized.json';
const generatedScssPath = process.argv[3] || 'assets/scss/settings/global/_ai-generated-tokens.scss';
const configPath = process.argv[4] || 'config.json';
const patchPath = process.argv[5] || 'tokens/generated/config.settings.patch.json';

const requiredPaths = [
    'color.primary.500',
    'color.primary.600',
    'color.secondary.500',
    'color.neutral.900',
    'layout.container.maxWidth',
];

const requiredConfigKeys = [
    'color-primary',
    'color-primaryDark',
    'color-secondary',
    'color-textBase',
    'color-success',
    'color-warning',
    'color-error',
    'color-info',
];

const getPath = (obj, keyPath) => keyPath.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);

const main = () => {
    const tokens = JSON.parse(fs.readFileSync(path.resolve(normalizedPath), 'utf8'));
    const scss = fs.readFileSync(path.resolve(generatedScssPath), 'utf8');
    const config = JSON.parse(fs.readFileSync(path.resolve(configPath), 'utf8'));
    const patch = JSON.parse(fs.readFileSync(path.resolve(patchPath), 'utf8'));

    const missing = requiredPaths.filter(keyPath => !getPath(tokens, keyPath));
    if (missing.length) {
        console.error(`Missing required token keys: ${missing.join(', ')}`);
        process.exit(1);
    }

    const requiredSnippets = [
        '$ai-color-primary:',
        '$ai-color-secondary:',
        '$ai-container-max-width:',
    ];

    const missingSnippets = requiredSnippets.filter(snippet => !scss.includes(snippet));
    if (missingSnippets.length) {
        console.error(`Generated SCSS is missing snippets: ${missingSnippets.join(', ')}`);
        process.exit(1);
    }

    const missingPatchKeys = requiredConfigKeys.filter(key => !patch.settings || !Object.prototype.hasOwnProperty.call(patch.settings, key));
    if (missingPatchKeys.length) {
        console.error(`Config patch missing keys: ${missingPatchKeys.join(', ')}`);
        process.exit(1);
    }

    const unknownConfigKeys = requiredConfigKeys.filter(key => !Object.prototype.hasOwnProperty.call(config.settings || {}, key));
    if (unknownConfigKeys.length) {
        console.error(`config.json does not contain expected settings keys: ${unknownConfigKeys.join(', ')}`);
        process.exit(1);
    }

    console.log('Validation passed for tokens, generated SCSS, and config patch mapping.');
};

main();
