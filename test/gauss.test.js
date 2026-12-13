'use strict';

const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
const Matrix = require('../matrix');
const { gauss, gaussForward, gaussBackward } = require('../gauss');

chai.use(sinonChai);
const { expect } = chai;

describe('Метод Гауса з тестовими дублями Matrix', function () {
  let sandbox;
  let matrix;

  beforeEach(function () {
    sandbox = sinon.createSandbox();
    matrix = new Matrix(2);
  });

  afterEach(function () {
    sandbox.restore();
  });

  it('передає до mull_add правильні індекси та множник', function () {
    sandbox.stub(matrix, 'get_rows').returns(2);
    const get = sandbox.stub(matrix, 'get').throws(new Error('Неочікуваний індекс'));
    get.withArgs(0, 0).returns(2);
    get.withArgs(1, 0).returns(4);

    const mock = sandbox.mock(matrix);
    mock.expects('mull_add').once().withExactArgs(1, 0, -2);
    mock.expects('set').once().withExactArgs(1, 0, 0);
    mock.expects('swap_with_nonzero_row').never();

    gaussForward(matrix);

    mock.verify();
  });

  it('міняє рядки за нульового опорного елемента і виконує виключення', function () {
    const get = sandbox.stub(matrix, 'get').throws(new Error('Неочікуваний індекс'));
    const pivot = get.withArgs(0, 0).throws(new Error('Зайвий виклик'));
    pivot.onFirstCall().returns(0);
    pivot.onSecondCall().returns(2);
    get.withArgs(1, 0).returns(4);

    const mock = sandbox.mock(matrix);
    const swap = mock.expects('swap_with_nonzero_row').once().withExactArgs(0);
    const add = mock.expects('mull_add').once().withExactArgs(1, 0, -2);
    const set = mock.expects('set').once().withExactArgs(1, 0, 0);

    gaussForward(matrix);

    mock.verify();
    expect(swap).to.have.been.calledBefore(add);
    expect(add).to.have.been.calledBefore(set);
  });

  it('пропускає виключення, коли після перестановки опорний елемент нульовий', function () {
    sandbox.stub(matrix, 'get').withArgs(0, 0).returns(0);
    const mock = sandbox.mock(matrix);
    mock.expects('swap_with_nonzero_row').once().withExactArgs(0);
    mock.expects('mull_add').never();
    mock.expects('set').never();

    gaussForward(matrix);

    mock.verify();
  });

  it('виконує зворотну підстановку за значеннями зі Stub', function () {
    const get = sandbox.stub(matrix, 'get').throws(new Error('Неочікуваний індекс'));
    get.withArgs(0, 0).returns(2);
    get.withArgs(0, 1).returns(1);
    get.withArgs(0, 2).returns(5);
    get.withArgs(1, 1).returns(3);
    get.withArgs(1, 2).returns(3);
    const getCols = sandbox.spy(matrix, 'get_cols');

    expect(gaussBackward(matrix)).to.deep.equal([2, 1]);
    expect(getCols).to.have.been.calledOnce;
    expect(get).to.have.been.calledWithExactly(1, 2);
  });

  it('повертає null для суперечливого рядка і зупиняє перевірки', function () {
    matrix = new Matrix(1);
    const mock = sandbox.mock(matrix);
    mock.expects('exists_wrong_row').once().withExactArgs().returns(true);
    mock.expects('exists_zero_row').never();
    mock.expects('get_cols').never();

    expect(gauss(matrix)).to.equal(null);
    mock.verify();
  });

  it('повертає null для нульового рядка без зворотної підстановки', function () {
    matrix = new Matrix(1);
    const mock = sandbox.mock(matrix);
    mock.expects('exists_wrong_row').once().withExactArgs().returns(false);
    mock.expects('exists_zero_row').once().withExactArgs().returns(true);
    mock.expects('get_cols').never();

    expect(gauss(matrix)).to.equal(null);
    mock.verify();
  });
});

describe('Метод Гауса з реальним об’єктом Matrix', function () {
  const cases = [
    { name: 'звичайна система', rows: [[2, 1, 5], [4, 5, 13]], expected: [2, 1] },
    { name: 'потрібна перестановка', rows: [[0, 1, 1], [2, 1, 5]], expected: [2, 1] },
    { name: 'несумісна система', rows: [[1, 1, 2], [2, 2, 5]], expected: null },
    { name: 'нескінченно багато розв’язків', rows: [[1, 1, 2], [2, 2, 4]], expected: null },
    { name: 'нульовий стовпець', rows: [[0, 1, 1], [0, 2, 2]], expected: null },
    { name: 'одне рівняння', rows: [[4, 2]], expected: [0.5] }
  ];

  for (const { name, rows, expected } of cases) {
    it(name, function () {
      const matrix = new Matrix(rows.length);
      rows.forEach((row, i) => row.forEach((value, j) => matrix.set(i, j, value)));

      expect(gauss(matrix)).to.deep.equal(expected);
    });
  }
});
