import * as migration_20261203_193043_initial from './20261203_193043_initial';

export const migrations = [
  {
    up: migration_20261203_193043_initial.up,
    down: migration_20261203_193043_initial.down,
    name: '20261203_193043_initial'
  },
];
