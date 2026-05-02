/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlibiResult, Tone, Audience, Strength } from "../types";

export async function generateAlibi(
  situation: string,
  audience: Audience,
  tone: Tone,
  strength: Strength
): Promise<AlibiResult> {
  try {
    const response = await fetch('/api/generate-alibi', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ situation, audience, tone, strength }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Server error occurred');
    }

    return await response.json() as AlibiResult;
  } catch (error) {
    console.error("API Error:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to generate alibi. Please check your secure connection.");
  }
}
