export enum EyeState {
  NORMAL = 'NORMAL',      // Idle, looking around
  SLEEP = 'SLEEP',        // Closed eyes (Paper)
  FOCUS = 'FOCUS',        // Dilated pupils, zoomed (Rock)
  ALERT = 'ALERT',        // Angry/Suspicious (Scissors)
  LOADING = 'LOADING',    // Initializing
  COOLDOWN = 'COOLDOWN'   // Rate limit hit, recharging
}

export interface GestureResponse {
  gesture: 'ROCK' | 'PAPER' | 'SCISSORS' | 'NONE';
}