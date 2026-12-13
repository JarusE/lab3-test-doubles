'use strict';

class Matrix {
  constructor(size) {
    if (!Number.isInteger(size) || size < 1) {
      throw new RangeError('Matrix size must be a positive integer');
    }
    this.rows = Array.from({ length: size }, () => Array(size + 1).fill(0));
  }

  get_rows() {
    return this.rows.length;
  }

  get_cols() {
    return this.rows.length + 1;
  }

  get(row, column) {
    return this.rows[row][column];
  }

  set(row, column, value) {
    this.rows[row][column] = value;
  }

  mull_add(target, source, factor) {
    for (let column = 0; column < this.get_cols(); column += 1) {
      this.rows[target][column] += factor * this.rows[source][column];
    }
  }

  swap_with_nonzero_row(pivot) {
    for (let row = pivot + 1; row < this.get_rows(); row += 1) {
      if (this.rows[row][pivot] !== 0) {
        [this.rows[pivot], this.rows[row]] = [this.rows[row], this.rows[pivot]];
        return;
      }
    }
  }

  exists_wrong_row() {
    return this.rows.some(row =>
      row.at(-1) !== 0 && row.slice(0, -1).every(value => value === 0)
    );
  }

  exists_zero_row() {
    return this.rows.some(row => row.every(value => value === 0));
  }
}

module.exports = Matrix;
