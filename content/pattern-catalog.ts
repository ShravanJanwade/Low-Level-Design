/**
 * Every pattern the catalog covers, with its family and the lesson that teaches it. Written
 * entries live in content/patterns/<id>.ts; the tests check each one against this list, and every
 * look-alike an entry names must be one of these patterns. (This file sits outside
 * content/patterns/ because every file in that folder is loaded as an entry.)
 */
import type { PatternEntry } from './types';

export type CatalogItem = { id: string; name: string; family: PatternEntry['family']; lessonId: string };

export const PATTERN_CATALOG: CatalogItem[] = [
  { id: 'singleton', name: 'Singleton', family: 'creational', lessonId: 'singleton' },
  { id: 'factory-method', name: 'Factory Method', family: 'creational', lessonId: 'factory-method' },
  { id: 'abstract-factory', name: 'Abstract Factory', family: 'creational', lessonId: 'abstract-factory' },
  { id: 'builder', name: 'Builder', family: 'creational', lessonId: 'builder' },
  { id: 'prototype', name: 'Prototype', family: 'creational', lessonId: 'prototype' },
  { id: 'object-pool', name: 'Object Pool', family: 'creational', lessonId: 'object-pool' },
  { id: 'adapter', name: 'Adapter', family: 'structural', lessonId: 'adapter' },
  { id: 'decorator', name: 'Decorator', family: 'structural', lessonId: 'decorator' },
  { id: 'facade', name: 'Facade', family: 'structural', lessonId: 'facade' },
  { id: 'proxy', name: 'Proxy', family: 'structural', lessonId: 'proxy' },
  { id: 'composite', name: 'Composite', family: 'structural', lessonId: 'composite' },
  { id: 'bridge', name: 'Bridge', family: 'structural', lessonId: 'bridge' },
  { id: 'flyweight', name: 'Flyweight', family: 'structural', lessonId: 'flyweight' },
  { id: 'strategy', name: 'Strategy', family: 'behavioral', lessonId: 'strategy' },
  { id: 'observer', name: 'Observer', family: 'behavioral', lessonId: 'observer' },
  { id: 'command', name: 'Command', family: 'behavioral', lessonId: 'command' },
  { id: 'state', name: 'State', family: 'behavioral', lessonId: 'state' },
  { id: 'template-method', name: 'Template Method', family: 'behavioral', lessonId: 'template-method' },
  { id: 'chain-of-responsibility', name: 'Chain of Responsibility', family: 'behavioral', lessonId: 'chain-of-responsibility' },
  { id: 'iterator', name: 'Iterator', family: 'behavioral', lessonId: 'iterator' },
  { id: 'mediator', name: 'Mediator', family: 'behavioral', lessonId: 'mediator' },
  { id: 'memento', name: 'Memento', family: 'behavioral', lessonId: 'memento' },
  { id: 'visitor', name: 'Visitor', family: 'behavioral', lessonId: 'visitor' },
  { id: 'specification', name: 'Specification', family: 'behavioral', lessonId: 'specification-interpreter' },
  { id: 'interpreter', name: 'Interpreter', family: 'behavioral', lessonId: 'specification-interpreter' },
  { id: 'null-object', name: 'Null Object', family: 'behavioral', lessonId: 'null-object-optional' },
];

export const catalogItemByName = (name: string): CatalogItem | undefined => PATTERN_CATALOG.find((p) => p.name === name);
