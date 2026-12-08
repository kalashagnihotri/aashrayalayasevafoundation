import * as migration_20261203_193043_initial from './20261203_193043_initial';
import * as migration_20261203_195523_editorial_chapters from './20261203_195523_editorial_chapters';
import * as migration_20261208_154820_cinematic_controls from './20261208_154820_cinematic_controls';

export const migrations = [
  {
    up: migration_20261203_193043_initial.up,
    down: migration_20261203_193043_initial.down,
    name: '20261203_193043_initial',
  },
  {
    up: migration_20261203_195523_editorial_chapters.up,
    down: migration_20261203_195523_editorial_chapters.down,
    name: '20261203_195523_editorial_chapters',
  },
  {
    up: migration_20261208_154820_cinematic_controls.up,
    down: migration_20261208_154820_cinematic_controls.down,
    name: '20261208_154820_cinematic_controls'
  },
];
