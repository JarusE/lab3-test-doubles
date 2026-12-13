'use strict';

function gaussForward(matrix) {
  const size = matrix.get_rows();

  for (let column = 0; column < size - 1; column += 1) {
    let pivot = matrix.get(column, column);
    if (pivot === 0) {
      matrix.swap_with_nonzero_row(column);
      pivot = matrix.get(column, column);
    }
    if (pivot === 0) {
      continue;
    }

    for (let row = column + 1; row < size; row += 1) {
      const coefficient = matrix.get(row, column);
      if (coefficient !== 0) {
        matrix.mull_add(row, column, -coefficient / pivot);
        matrix.set(row, column, 0);
      }
    }
  }
}

function gaussBackward(matrix) {
  const size = matrix.get_rows();
  const lastColumn = matrix.get_cols() - 1;
  const solution = Array(size);

  for (let row = size - 1; row >= 0; row -= 1) {
    const pivot = matrix.get(row, row);
    if (pivot === 0) {
      return null;
    }

    let value = matrix.get(row, lastColumn);
    for (let column = row + 1; column < size; column += 1) {
      value -= matrix.get(row, column) * solution[column];
    }
    solution[row] = value / pivot;
  }
  return solution;
}

function gauss(matrix) {
  gaussForward(matrix);
  if (matrix.exists_wrong_row() || matrix.exists_zero_row()) {
    return null;
  }
  return gaussBackward(matrix);
}

module.exports = { gauss, gaussForward, gaussBackward };
