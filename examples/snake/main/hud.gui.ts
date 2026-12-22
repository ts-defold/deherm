import { component, GuiComponent, gui, type DefoldHash, type Node } from "@deherm/project";

const SNAKE_STATE: DefoldHash = "#snake_state";

interface HudState {
  score: Node;
  hint: Node;
}
interface SnakeStateMessage {
  score: number;
  status: string;
}

class SnakeHud extends GuiComponent implements HudState {
  declare score: Node;
  declare hint: Node;
  override init(): void {
    this.score = gui.getNode("score");
    this.hint = gui.getNode("hint");
    // Show the attract instruction as soon as this GUI attaches.
    gui.setText(this.hint, "DEMO PLAYING  /  PRESS ARROWS OR WASD TO START");
  }
  override onMessage(messageId: DefoldHash, message: SnakeStateMessage): void {
    if (messageId !== SNAKE_STATE) return;
    gui.setText(this.score, `SCORE ${String(message.score).padStart(3, "0")}`);
    gui.setText(
      this.hint,
      message.status === "attract"
        ? "DEMO PLAYING  /  PRESS ARROWS OR WASD TO START"
        : message.status === "lost"
          ? "GAME OVER  /  PRESS R TO RESTART"
          : message.status === "won"
            ? "BOARD CLEARED  /  PRESS R TO RESTART"
            : message.status === "paused"
              ? "PAUSED  /  PRESS SPACE TO RESUME"
              : message.status === "ready"
                ? "PRESS ARROWS / WASD TO START    SPACE TO PAUSE"
                : "ARROWS / WASD TO TURN    SPACE TO PAUSE    R TO RESTART",
    );
  }
}

export default component(SnakeHud);
