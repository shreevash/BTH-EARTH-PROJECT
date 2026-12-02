export interface GameInput {
  moveX: number;
  moveY: number;
  sprint: boolean;
  walk: boolean;
  jumpPressed: boolean;
  interactPressed: boolean;
}

export function createGameInput(): GameInput {
  return { moveX: 0, moveY: 0, sprint: false, walk: false, jumpPressed: false, interactPressed: false };
}

export function clearGameInput(input: GameInput): void {
  input.moveX = 0;
  input.moveY = 0;
  input.sprint = false;
  input.walk = false;
  input.jumpPressed = false;
  input.interactPressed = false;
}
