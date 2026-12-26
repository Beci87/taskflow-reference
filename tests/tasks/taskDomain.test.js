import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAndValidateTitle, ValidationError } from '../../src/tasks/taskDomain.js';

function buildRepeatedTitle(length) {
  return 'A'.repeat(length);
}

test('érvényes címnél visszaadja a megtisztított szöveget (happy path)', () => {
  // Arrange
  const rawInput = '  API dokumentáció elkészítése  ';

  // Act
  const result = normalizeAndValidateTitle(rawInput);

  // Assert
  assert.equal(result, 'API dokumentáció elkészítése');
});

test('elfogadja a pontosan 3 és pontosan 120 karakteres címeket (edge cases)', () => {
  // Arrange
  const minBoundaryTitle = '  Fix  ';
  const maxBoundaryTitle = buildRepeatedTitle(120);

  // Act
  const minResult = normalizeAndValidateTitle(minBoundaryTitle);
  const maxResult = normalizeAndValidateTitle(maxBoundaryTitle);

  // Assert
  assert.equal(minResult, 'Fix');
  assert.equal(maxResult.length, 120);
});

test('elutasítja a túl rövid, túl hosszú vagy csak szóközökből álló címet részletes ValidationError-ral', () => {
  // Arrange
  const tooShort = '  ab  ';
  const whitespaceOnly = '     ';
  const tooLong = buildRepeatedTitle(121);

  // Act & Assert – nemcsak a kivételtípust, hanem a mezőszintű hibát és 400-as státuszt is ellenőrizzük
  const assertTitleValidation = (err) =>
    err instanceof ValidationError &&
    err.status === 400 &&
    Array.isArray(err.errors?.title) &&
    err.errors.title.length > 0;

  assert.throws(() => normalizeAndValidateTitle(tooShort), assertTitleValidation);
  assert.throws(() => normalizeAndValidateTitle(whitespaceOnly), assertTitleValidation);
  assert.throws(() => normalizeAndValidateTitle(tooLong), assertTitleValidation);
});
