import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type AnchorConfig, validateAnchorConfig } from '../config';

const REPO_ROOT = resolve(__dirname, '../../..');
const SCHEMA_PATH = resolve(REPO_ROOT, 'config_schema.json');
const MINIMAL_EXAMPLE_PATH = resolve(REPO_ROOT, 'examples/configs/minimal.config.json');
const DISCOVERY_EXAMPLE_PATH = resolve(REPO_ROOT, 'examples/configs/discovery-anchor.config.json');

interface JsonSchemaDoc {
  $schema: string;
  $id: string;
  type: string;
  required: string[];
  additionalProperties: boolean;
  properties: Record<string, { pattern?: string; type?: string; $ref?: string }>;
  $defs: Record<string, { required?: string[]; properties?: Record<string, unknown> }>;
  examples: AnchorConfig[];
}

const schema = JSON.parse(readFileSync(SCHEMA_PATH, 'utf8')) as JsonSchemaDoc;
const minimalExample = JSON.parse(readFileSync(MINIMAL_EXAMPLE_PATH, 'utf8')) as AnchorConfig;
const discoveryExample = JSON.parse(readFileSync(DISCOVERY_EXAMPLE_PATH, 'utf8')) as AnchorConfig;

describe('config_schema.json', () => {
  it('declares Draft 2020-12 meta-schema and a versioned $id', () => {
    expect(schema.$schema).toBe('https://json-schema.org/draft/2020-12/schema');
    expect(schema.$id).toMatch(/\/v1\/config_schema\.json$/);
    expect(schema.type).toBe('object');
  });

  it('explicitly separates required and optional top-level fields and allows additive extensions', () => {
    expect(schema.required).toEqual(['schemaVersion', 'anchorUrl']);
    expect(schema.additionalProperties).toBe(true);

    // Core optional SDK configuration areas must be explicitly defined
    for (const optionalKey of [
      'domain',
      'network',
      'contractId',
      'rpcUrl',
      'timeout',
      'endpoints',
      'streaming',
      'retry',
      'rateLimit',
      'knownAttestors',
      'discovery',
    ]) {
      expect(schema.properties).toHaveProperty(optionalKey);
      expect(schema.required).not.toContain(optionalKey);
    }
  });

  it('versions configs under major version 1 so future additive v1.x configs remain valid', () => {
    const pattern = new RegExp(schema.properties.schemaVersion.pattern!);
    expect(pattern.test('1')).toBe(true);
    expect(pattern.test('1.0')).toBe(true);
    expect(pattern.test('1.0.0')).toBe(true);
    expect(pattern.test('1.2.3')).toBe(true);
    expect(pattern.test('2.0.0')).toBe(false);
    expect(pattern.test('v1')).toBe(false);
  });

  it('defines explicit required fields on nested rateLimit and knownAttestor definitions', () => {
    expect(schema.$defs.rateLimitConfig.required).toEqual([
      'perAttestorLimit',
      'globalLimit',
      'windowMs',
    ]);
    expect(schema.$defs.knownAttestor.required).toEqual(['address']);
  });

  it('ships example configs that also pass SDK runtime validateAnchorConfig', () => {
    expect(validateAnchorConfig(minimalExample)).toEqual({ valid: true });
    expect(validateAnchorConfig(discoveryExample)).toEqual({ valid: true });

    for (const embedded of schema.examples) {
      expect(validateAnchorConfig(embedded)).toEqual({ valid: true });
    }
  });
});
