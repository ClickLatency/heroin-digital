// heroin.digital v34.0 — 4-Movement Sequencer Chords, Volume Ladder & Guitar Patterns (ES Module)

export const MODERN_CHORDS = [
        {
          name: 'F#m9',
          sub: 46.25, subSlide: 46.25,
          walk: [92.50, 110.00, 138.59, 110.00], // F#2 -> A2 -> C#3 -> A2 (pure F#m triad)
          keys: [185.00, 220.00, 277.18, 329.63, 415.30], // F#3 A3 C#4 E4 G#4
          jazzVoicing: [220.00, 277.18, 329.63, 415.30, 554.37], // A3 C#4 E4 G#4 C#5
          hornVoicing: [277.18, 329.63, 415.30], // C#4 E4 G#4
          soloScale: [369.99, 440.00, 493.88, 554.37, 659.25, 739.99], // F# minor pentatonic + 6th-free smooth tones
          formant: 739.99
        },
        {
          name: 'Dmaj9',
          sub: 36.71, subSlide: 73.42,
          walk: [73.42, 92.50, 110.00, 92.50], // D2 -> F#2 -> A2 -> F#2
          keys: [146.83, 220.00, 277.18, 329.63, 369.99], // D3 A3 C#4 E4 F#4
          jazzVoicing: [185.00, 220.00, 277.18, 329.63, 440.00], // F#3 A3 C#4 E4 A4
          hornVoicing: [277.18, 329.63, 440.00], // C#4 E4 A4
          soloScale: [369.99, 440.00, 493.88, 554.37, 659.25, 739.99],
          formant: 659.25
        },
        {
          name: 'Bm9',
          sub: 61.74, subSlide: 61.74,
          walk: [61.74, 73.42, 92.50, 73.42], // B1 -> D2 -> F#2 -> D2
          keys: [123.47, 185.00, 220.00, 293.66, 329.63], // B2 F#3 A3 D4 E4 (no C#4/D4 clash)
          jazzVoicing: [185.00, 220.00, 293.66, 369.99, 493.88], // F#3 A3 D4 F#4 B4
          hornVoicing: [293.66, 369.99, 440.00], // D4 F#4 A4
          soloScale: [369.99, 440.00, 493.88, 554.37, 659.25, 739.99],
          formant: 587.33
        },
        {
          name: 'C#m7',
          sub: 69.30, subSlide: 69.30,
          walk: [69.30, 82.41, 103.83, 82.41], // C#2 -> E2 -> G#2 -> E2 (pure C#m)
          keys: [138.59, 164.81, 207.65, 246.94, 329.63], // C#3 E3 G#3 B3 E4
          jazzVoicing: [207.65, 246.94, 329.63, 415.30, 493.88], // G#3 B3 E4 G#4 B4
          hornVoicing: [246.94, 329.63, 415.30], // B3 E4 G#4
          soloScale: [369.99, 415.30, 493.88, 554.37, 659.25, 739.99],
          formant: 554.37
        }
      ];

export const MELODIC_VOL_LADDER = [
        { hz: 185.00, note: 'F#3', deg: 'ROOT · F#m11' },
        { hz: 220.00, note: 'A3',  deg: 'b3RD · WARM' },
        { hz: 246.94, note: 'B3',  deg: '11TH · SOUL' },
        { hz: 277.18, note: 'C#4', deg: '5TH · ANCHOR' },
        { hz: 329.63, note: 'E4',  deg: 'b7TH · JAZZ' },
        { hz: 369.99, note: 'F#4', deg: 'OCTAVE · CLEAR' },
        { hz: 415.30, note: 'G#4', deg: '9TH · LUSH' },
        { hz: 440.00, note: 'A4',  deg: '10TH · VELVET' },
        { hz: 493.88, note: 'B4',  deg: '11TH · MODAL' },
        { hz: 554.37, note: 'C#5', deg: '12TH · BRIGHT' },
        { hz: 622.25, note: 'D#5', deg: '13TH · DORIAN' },
        { hz: 739.99, note: 'F#5', deg: 'APEX · CROWN' }
      ];

export const GUITAR_PATTERNS = [
        [0, 3, 6, 8, 11, 14],   // Melancholic rolling arpeggio
        [0, 2, 6, 10, 12, 15],  // Syncopated late-night pick
      ];
