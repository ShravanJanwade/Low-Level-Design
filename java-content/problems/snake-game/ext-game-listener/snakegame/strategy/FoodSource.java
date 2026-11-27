package snakegame.strategy;

import java.util.List;
import snakegame.model.Food;
import snakegame.model.Position;

/** Decides where the next food appears, and what it is. Leave this file as it is. */
public interface FoodSource {
    /** Food on one of the free cells, which are listed row by row from the top left. */
    Food place(List<Position> freeCells);
}
