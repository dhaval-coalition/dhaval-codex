#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const https = require('https');

const outputPath = process.argv[2] || 'tokens/testing-palette.json';
const fileKey = process.argv[3] || process.env.FIGMA_FILE_KEY;
const figmaToken = process.env.FIGMA_TOKEN;
const sourceJsonPath = process.argv[4];

const toHex = (color) => {
    if (!color) return null;
    if (typeof color === 'string' && color.startsWith('#')) return color.toUpperCase();
    if (typeof color !== 'object') return null;

    const toByte = v => Math.max(0, Math.min(255, Math.round((v || 0) * 255)));
    const r = toByte(color.r).toString(16).padStart(2, '0');
    const g = toByte(color.g).toString(16).padStart(2, '0');
    const b = toByte(color.b).toString(16).padStart(2, '0');

    return `#${r}${g}${b}`.toUpperCase();
};

const getJson = url => new Promise((resolve, reject) => {
    const req = https.get(url, {
        headers: {
            'X-Figma-Token': figmaToken,
        },
    }, (res) => {
        let raw = '';
        res.on('data', chunk => { raw += chunk; });
        res.on('end', () => {
            if (res.statusCode < 200 || res.statusCode >= 300) {
                reject(new Error(`Figma API request failed (${res.statusCode}): ${raw.slice(0, 300)}`));
                return;
            }

            try {
                resolve(JSON.parse(raw));
            } catch (error) {
                reject(error);
            }
        });
    });

    req.on('error', reject);
});

const setDeep = (obj, keyPath, value) => {
    const parts = keyPath.split('.').filter(Boolean);
    let current = obj;

    for (let i = 0; i < parts.length - 1; i += 1) {
        const key = parts[i];
        if (!current[key] || typeof current[key] !== 'object') {
            current[key] = {};
        }
        current = current[key];
    }

    current[parts[parts.length - 1]] = value;
};

const normalizeName = (name) => name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/\//g, '.')
    .replace(/[^a-z0-9.-]/g, '');


const ensureDefaults = (tokens) => {
    const defaults = {
        color: {
            primary: { 500: '#2563EB', 600: '#1D4ED8' },
            secondary: { 500: '#7C3AED', 600: '#6D28D9' },
            neutral: { 0: '#FFFFFF', 100: '#F3F4F6', 700: '#374151', 900: '#111827' },
            semantic: { success: '#16A34A', warning: '#D97706', error: '#DC2626', info: '#0284C7' },
        },
        layout: { container: { maxWidth: '1200px' } },
        radius: { button: '4px', input: '4px' },
    };

    const merge = (target, source) => {
        Object.keys(source).forEach((key) => {
            const s = source[key];
            const v = target[key];
            if (v === undefined) {
                target[key] = s;
                return;
            }
            if (s && typeof s === 'object' && !Array.isArray(s) && v && typeof v === 'object') {
                merge(v, s);
            }
        });
    };

    merge(tokens, defaults);
};

const mapColorVariable = (tokens, variable) => {
    const modeValues = variable.valuesByMode || {};
    const firstModeValue = Object.values(modeValues)[0];
    const hex = toHex(firstModeValue);

    if (!hex) return;

    const normalizedName = normalizeName(variable.name);

    // Example expected names:
    // color/primary/500, color/secondary/500, color/neutral/900, color/semantic/success
    if (!normalizedName.startsWith('color.')) return;

    const parts = normalizedName.split('.');
    if (parts.length < 3) return;

    const [, group, scaleOrName] = parts;
    const maybeTone = parts[3];

    if (group === 'semantic') {
        setDeep(tokens, `color.semantic.${scaleOrName}`, hex);
        return;
    }

    if (maybeTone) {
        setDeep(tokens, `color.${group}.${maybeTone}`, hex);
        return;
    }

    setDeep(tokens, `color.${group}.${scaleOrName}`, hex);
};

const main = async () => {
    let payload;

    if (sourceJsonPath) {
        payload = JSON.parse(fs.readFileSync(path.resolve(sourceJsonPath), 'utf8'));
    } else {
        if (!figmaToken) {
            throw new Error('Missing FIGMA_TOKEN environment variable.');
        }

        if (!fileKey) {
            throw new Error('Missing FIGMA file key. Pass as arg2 or FIGMA_FILE_KEY env var.');
        }

        const variablesEndpoint = `https://api.figma.com/v1/files/${fileKey}/variables/local`;
        payload = await getJson(variablesEndpoint);
    }

    const variables = payload?.meta?.variables || {};

    const tokens = {
        color: {
            primary: {},
            secondary: {},
            neutral: {},
            semantic: {},
        },
        layout: {
            container: {
                maxWidth: '1200px',
            },
        },
        radius: {
            button: '4px',
            input: '4px',
        },
    };

    Object.values(variables).forEach((variable) => {
        if (variable?.resolvedType === 'COLOR') {
            mapColorVariable(tokens, variable);
        }
    });

    ensureDefaults(tokens);

    fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
    fs.writeFileSync(path.resolve(outputPath), `${JSON.stringify(tokens, null, 2)}\n`);

    console.log(`Imported Figma variables into ${outputPath}`);
};

main().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
