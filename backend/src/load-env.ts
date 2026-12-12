import { existsSync } from 'fs';

// Nest does not read .env on its own. Load it (Node >= 20.12) before any other module reads
// process.env. Variables that are already set in the real environment take precedence.
if (existsSync('.env')) process.loadEnvFile('.env');
