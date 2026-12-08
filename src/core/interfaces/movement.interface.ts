import { Direction } from "../enums/direction.enum";

export interface Movement {
  speed: number,
  direction?: Direction,
  jumpForce?: number
}
