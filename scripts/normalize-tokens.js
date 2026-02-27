#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const inputPath = process.argv[2] || 'tokens/testing-palette.json';
const outputPath = process.argv[3] || 'tokens/generated/tokens.normalized.json';

const readJson = filePath => JSON.parse(fs.readFileSync(path.resolve(filePath), 'utf8'));

const toHex = (value) => {
    if (typeof value !== 'string') return value;
    const upper = value.trim().toUpperCase();
    return /^#[0-9A-F]{6}$/.test(upper) ? upper : value;
};

const main = () => {
    const raw = readJson(inputPath);
    const normalized = {
        color: {
            primary: {
                500: toHex(raw?.color?.primary?.['500']),
                600: toHex(raw?.color?.primary?.['600']),
            },
            secondary: {
                500: toHex(raw?.color?.secondary?.['500']),
                600: toHex(raw?.color?.secondary?.['600']),
            },
            neutral: {
                0: toHex(raw?.color?.neutral?.['0']),
                100: toHex(raw?.color?.neutral?.['100']),
                700: toHex(raw?.color?.neutral?.['700']),
                900: toHex(raw?.color?.neutral?.['900']),
            },
            semantic: {
                success: toHex(raw?.color?.semantic?.success),
                warning: toHex(raw?.color?.semantic?.warning),
                error: toHex(raw?.color?.semantic?.error),
                info: toHex(raw?.color?.semantic?.info),
            },
        },
        layout: {
            container: {
                maxWidth: raw?.layout?.container?.maxWidth || '1200px',
            },
        },
        radius: {
            button: raw?.radius?.button || '4px',
            input: raw?.radius?.input || '4px',
        },
    };

    fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
    fs.writeFileSync(path.resolve(outputPath), `${JSON.stringify(normalized, null, 2)}\n`);

    console.log(`Normalized tokens written to ${outputPath}`);
};

main();
