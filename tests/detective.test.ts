import { describe, expect, it } from 'vitest';
import { SAMPLE_LOST_CASE, SEED_FOUND_ITEMS } from '../src/data/seedData';
import { extractDominantColorsFromPixels, mapRgbToColorName } from '../src/engine/imageAnalyzer';
import {
  findCandidateMatches,
  haversineDistanceKm,
  isTimelinePlausible,
  MAX_DISTANCE_KM,
} from '../src/engine/matchingEngine';
import {
  generateRecoveryPin,
  generateVerificationQuiz,
  gradeVerificationAttempt,
  MAX_QUIZ_ATTEMPTS,
  toPublicItemDTO,
} from '../src/engine/verificationAgent';
import { ItemSubmission, validateImageFile } from '../src/schemas/itemSchemas';

describe('The Lost & Found Detective — Engine & Security Suite', () => {
  it('1. Haversine distance & time-travel paradox telemetry filtering', () => {
    const library = { lat: 37.4275, lng: -122.1697 };
    const farAway = { lat: 37.48, lng: -122.25 };
    expect(haversineDistanceKm(library, farAway)).toBeGreaterThan(MAX_DISTANCE_KM);

    const now = Date.now();
    expect(isTimelinePlausible(now, now - 3 * 3600 * 1000)).toBe(false);
    expect(isTimelinePlausible(now, now - 1800 * 1000)).toBe(true);
    expect(isTimelinePlausible(now, now + 2 * 3600 * 1000)).toBe(true);

    // Far away & recent lost timestamp -> triggers both distance and time paradox eliminations
    const farLostReport: ItemSubmission = {
      ...SAMPLE_LOST_CASE,
      coordinates: farAway,
      timestamp: now - 3 * 3600 * 1000,
    };
    const farResult = findCandidateMatches(farLostReport, SEED_FOUND_ITEMS);
    expect(farResult.telemetry.totalDatabaseItems).toBe(SEED_FOUND_ITEMS.length);
    expect(farResult.telemetry.candidatesAfterGeoTimeFilter).toBe(0);
    expect(farResult.telemetry.eliminatedByTimeParadox).toBeGreaterThan(0);
    expect(farResult.telemetry.eliminatedByDistance).toBeGreaterThan(0);
    expect(farResult.matches).toHaveLength(0);
  });

  it('2. Blind Vault secret stripping via toPublicItemDTO', () => {
    const secretFoundItem = SEED_FOUND_ITEMS[0];
    expect(secretFoundItem.hiddenVaultClues?.length).toBeGreaterThanOrEqual(3);

    const publicDto = toPublicItemDTO(secretFoundItem);
    expect(publicDto).not.toHaveProperty('hiddenVaultClues');
    expect(publicDto).not.toHaveProperty('imageUrl');
    expect(publicDto).not.toHaveProperty('alternateContactEmail');
    expect(publicDto.blurredImageUrl).toBe(secretFoundItem.blurredImageUrl);
    expect(publicDto.title).toBe(secretFoundItem.title);
  });

  it('3. 4-factor forensic match scoring with photo colors and without photo (proxy mode)', () => {
    const now = Date.now();
    const withPhotoColors: ItemSubmission = {
      ...SAMPLE_LOST_CASE,
      timestamp: now - 8 * 3600 * 1000,
    };
    const resultWithColors = findCandidateMatches(withPhotoColors, SEED_FOUND_ITEMS);
    expect(resultWithColors.telemetry.totalDatabaseItems).toBe(SEED_FOUND_ITEMS.length);
    expect(resultWithColors.telemetry.candidatesAfterGeoTimeFilter).toBe(SEED_FOUND_ITEMS.length);
    expect(resultWithColors.matches[0]?.item.id).toBe('found-phone-01');
    expect(resultWithColors.matches[0]?.confidence).toBeGreaterThan(60);
    expect(resultWithColors.matches[0]?.breakdown.visualColorScore).toBeGreaterThan(50);
    expect(resultWithColors.matches[0]?.breakdown.categoryBrandScore).toBeGreaterThan(75);

    const noPhotoProxy: ItemSubmission = {
      ...SAMPLE_LOST_CASE,
      colorTags: [],
      timestamp: now - 8 * 3600 * 1000,
    };
    const resultNoPhoto = findCandidateMatches(noPhotoProxy, SEED_FOUND_ITEMS);
    expect(resultNoPhoto.matches[0]?.item.id).toBe('found-phone-01');
    expect(resultNoPhoto.matches[0]?.confidence).toBeGreaterThan(55);
  });

  it('4. 3-question quiz grading, 6-digit PIN generation, and 3-attempt lockout', () => {
    const phone = SEED_FOUND_ITEMS[0];
    const quiz = generateVerificationQuiz(phone);
    expect(quiz).toHaveLength(3);

    const passResult = gradeVerificationAttempt(
      phone,
      {
        [quiz[0].id]: 'Mountain Sunset',
        [quiz[1].id]: 'space shuttle sticker',
        [quiz[2].id]: 'wrong corner',
      },
      0
    );
    expect(passResult.passed).toBe(true);
    expect(passResult.score).toBe(2);
    expect(passResult.recoveryPin).toMatch(/^\d{6}$/);
    expect(passResult.locked).toBe(false);

    expect(generateRecoveryPin()).toMatch(/^\d{6}$/);

    const fail1 = gradeVerificationAttempt(phone, { [quiz[0].id]: 'nope' }, 0);
    expect(fail1.passed).toBe(false);
    expect(fail1.attemptsRemaining).toBe(2);
    expect(fail1.locked).toBe(false);

    const fail3 = gradeVerificationAttempt(phone, { [quiz[0].id]: 'nope' }, MAX_QUIZ_ATTEMPTS - 1);
    expect(fail3.passed).toBe(false);
    expect(fail3.attemptsRemaining).toBe(0);
    expect(fail3.locked).toBe(true);
    expect(fail3.recoveryPin).toBeUndefined();

    const postLock = gradeVerificationAttempt(phone, { [quiz[0].id]: 'mountain sunset' }, 3);
    expect(postLock.locked).toBe(true);
    expect(postLock.passed).toBe(false);
  });

  it('5. Canvas pixel color extraction & upload MIME/size validation', () => {
    expect(mapRgbToColorName(20, 45, 105)).toBe('navy');
    const pixels = new Uint8ClampedArray(64);
    for (let i = 0; i < pixels.length; i += 4) {
      pixels[i] = 215;
      pixels[i + 1] = 40;
      pixels[i + 2] = 45;
      pixels[i + 3] = 255;
    }
    expect(extractDominantColorsFromPixels(pixels, 1)).toEqual(['red']);

    expect(validateImageFile({ type: 'image/png', size: 1024 }).valid).toBe(true);
    expect(validateImageFile({ type: 'application/pdf', size: 1024 }).valid).toBe(false);
    expect(validateImageFile({ type: 'image/jpeg', size: 10 * 1024 * 1024 }).valid).toBe(false);
  });
});
