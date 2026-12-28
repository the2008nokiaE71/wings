export type NewSightingInput = {
  birdId: string;
  observedAt?: string;
  location: string;
  notes?: string;
};

export type ValidatedSighting = {
  birdId: string;
  observedAt: string;
  location: string;
  notes: string;
};

export function validateSightingInput(input: NewSightingInput): ValidatedSighting {
  const birdId = input.birdId.trim();
  const location = input.location.trim();
  const observedAt = input.observedAt ?? new Date().toISOString();

  if (!birdId) {
    throw new Error('Choose a bird.');
  }
  if (!location) {
    throw new Error('Add a location.');
  }
  if (Number.isNaN(Date.parse(observedAt))) {
    throw new Error('Invalid observation date.');
  }

  return {
    birdId,
    observedAt,
    location,
    notes: input.notes?.trim() ?? ''
  };
}
