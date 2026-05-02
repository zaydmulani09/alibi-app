/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FollowUp {
  question: string;
  answer: string;
}

export interface AlibiResult {
  excuse: string;
  timeline: string[];
  followups: FollowUp[];
}

export interface SavedAlibi extends AlibiResult {
  id: string;
  title: string;
  date: string;
  status: 'Finalized' | 'Archived';
  category: string;
  tags: string[];
}

export type Screen = 'HOME' | 'GENERATOR' | 'RESULT' | 'VAULT' | 'SETTINGS' | 'VIEW_DETAIL';
export type Tone = 'Casual' | 'Serious' | 'Funny' | 'Dramatic';
export type Audience = 'Boss' | 'Friend' | 'Parent' | 'Teacher' | 'Partner' | 'Client';
export type Strength = 'Light' | 'Medium' | 'Full';
